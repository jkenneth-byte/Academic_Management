import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import {
  Box, Button, Container, Flex, Heading, Input, Table, Thead, Tbody, Tr, Th, Td,
  Text, VStack, HStack, Select, Badge, IconButton, FormControl, FormLabel, useToast,
  AlertDialog, AlertDialogBody, AlertDialogFooter, AlertDialogHeader, AlertDialogContent, AlertDialogOverlay,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton,
  useDisclosure, Tooltip
} from "@chakra-ui/react";
import { DeleteIcon, EditIcon, AddIcon, SettingsIcon, DownloadIcon } from "@chakra-ui/icons";
import axios from "axios";
import { useRouter } from "next/router";

const API_URL = "http://localhost:5000/students";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({ fullname: "", studentno: "", gradelevel: "1" });
  
  // Filtering States
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [sortOrder, setSortOrder] = useState("name_asc");

  // Modals
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const [editData, setEditData] = useState<any>(null);
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    else fetchStudents(token);
  }, []);

  const fetchStudents = async (token: string) => {
    try {
      const { data } = await axios.get(API_URL, { headers: { Authorization: token } });
      setStudents(data);
    } catch (err: any) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
         localStorage.removeItem("token");
         router.push("/login");
      }
    }
  };

  const handleAddStudent = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      await axios.post(API_URL, formData, { headers: { Authorization: token } });
      toast({ title: "Student added", status: "success" });
      fetchStudents(token);
      setFormData({ fullname: "", studentno: "", gradelevel: "1" });
    } catch (err) {
      toast({ title: "Error adding student", status: "error" });
    }
  };

  const openEditModal = (student: any) => { setEditData(student); onEditOpen(); };
  const handleSaveEdit = async () => {
    const token = localStorage.getItem("token");
    if (!token || !editData) return;
    try {
      await axios.put(`${API_URL}/${editData._id}`, editData, { headers: { Authorization: token } });
      toast({ title: "Student updated.", status: "success" });
      fetchStudents(token);
      onEditClose();
    } catch (err) {
      toast({ title: "Error updating", status: "error" });
    }
  };

  const confirmDelete = (id: string) => { setDeleteId(id); onDeleteOpen(); };
  const handleDelete = async () => {
    const token = localStorage.getItem("token");
    if (!token || !deleteId) return;
    try {
      await axios.delete(`${API_URL}/${deleteId}`, { headers: { Authorization: token } });
      toast({ title: "Student deleted.", status: "success" });
      fetchStudents(token);
      onDeleteClose();
    } catch (err) {
      toast({ title: "Error deleting", status: "error" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    router.push("/login");
  };

  const calculateGenAvg = (grades: any[]) => {
    let total = 0, count = 0;
    grades.forEach(g => {
        const quarters = [g.q1, g.q2, g.q3, g.q4].filter(q => q !== null);
        if (quarters.length > 0) {
            total += quarters.reduce((a, b) => a + b, 0) / quarters.length;
            count++;
        }
    });
    return count === 0 ? 0 : parseFloat((total / count).toFixed(2));
  };

  // --- CSV EXPORT LOGIC ---
  const exportToCSV = () => {
    const subjects = ['English', 'Math', 'Science', 'MAPEH', 'A.P.', 'E.S.P.'];
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Headers
    csvContent += "LRN,Full Name,Grade Level," + subjects.join(",") + ",General Average\n";

    filteredStudents.forEach((s: any) => {
      let row = `"${s.studentno}","${s.fullname}",${s.gradelevel}`;
      
      let totalAvg = 0;
      let subCount = 0;

      subjects.forEach(subName => {
        const gradeObj = s.grades.find((g: any) => g.subject === subName);
        if (gradeObj) {
          const quarters = [gradeObj.q1, gradeObj.q2, gradeObj.q3, gradeObj.q4].filter(q => q !== null);
          if (quarters.length > 0) {
            const subAvg = quarters.reduce((a, b) => a + b, 0) / quarters.length;
            row += `,${subAvg.toFixed(2)}`;
            totalAvg += subAvg;
            subCount++;
          } else {
            row += `,-`; // No grades yet
          }
        } else {
          row += `,-`;
        }
      });

      const genAvg = subCount > 0 ? (totalAvg / subCount).toFixed(2) : "-";
      row += `,${genAvg}\n`;
      csvContent += row;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Grades_Export_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- MULTI-LAYER FILTERING LOGIC ---
  let filteredStudents = students.filter((s: any) => {
    const matchesSearch = s.fullname.toLowerCase().includes(search.toLowerCase()) || s.studentno.includes(search);
    const matchesLevel = filterLevel === "" || s.gradelevel.toString() === filterLevel;
    return matchesSearch && matchesLevel;
  });

  filteredStudents.sort((a: any, b: any) => {
    if (sortOrder === "name_asc") return a.fullname.localeCompare(b.fullname);
    if (sortOrder === "name_desc") return b.fullname.localeCompare(a.fullname);
    if (sortOrder === "avg_desc") return calculateGenAvg(b.grades) - calculateGenAvg(a.grades);
    return 0;
  });

  return (
    <Box bg="gray.50" minH="100vh" pb={10}>
      <Head><title>GradeSys Pro</title></Head>

      <Box bg="white" px={8} py={4} shadow="sm" borderBottom="1px" borderColor="gray.200">
        <Flex justify="space-between" align="center">
          <HStack spacing={3}>
            <Box bg="indigo.600" p={2} borderRadius="md" color="white">🎓</Box>
            <Box>
              <Heading size="md" color="gray.700">GradeSys Pro</Heading>
              <Text fontSize="xs" fontWeight="bold" color="gray.400" letterSpacing="wide">CLASS MASTERLIST</Text>
            </Box>
          </HStack>
          <HStack>
             <Button leftIcon={<DownloadIcon />} size="sm" colorScheme="green" variant="outline" onClick={exportToCSV}>
                Export CSV
             </Button>
             <Button colorScheme="red" variant="ghost" size="sm" onClick={handleLogout}>Sign Out</Button>
          </HStack>
        </Flex>
      </Box>

      <Container maxW="container.xl" mt={8}>
        <Flex gap={6} direction={{ base: "column", lg: "row" }}>
          
          <Box w={{ base: "100%", lg: "25%" }}>
             <Box bg="white" p={6} borderRadius="xl" shadow="sm" border="1px" borderColor="gray.200" position="sticky" top="20px">
                <Heading size="md" mb={6} display="flex" alignItems="center" gap={2}>
                    <AddIcon color="indigo.500" boxSize={4}/> Add Student
                </Heading>
                <VStack spacing={4}>
                    <FormControl>
                        <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Full Name</FormLabel>
                        <Input value={formData.fullname} onChange={e => setFormData({...formData, fullname: e.target.value})} />
                    </FormControl>
                    <FormControl>
                        <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">LRN</FormLabel>
                        <Input value={formData.studentno} onChange={e => setFormData({...formData, studentno: e.target.value})} />
                    </FormControl>
                    <FormControl>
                        <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Grade Level</FormLabel>
                        <Select value={formData.gradelevel} onChange={e => setFormData({...formData, gradelevel: e.target.value})}>
                            {[1,2,3,4,5,6].map(g => <option key={g} value={g}>Grade {g}</option>)}
                        </Select>
                    </FormControl>
                    <Button w="full" colorScheme="blue" onClick={handleAddStudent}>Create Record</Button>
                </VStack>
             </Box>
          </Box>

          <Box w={{ base: "100%", lg: "75%" }}>
            <Box bg="white" borderRadius="xl" shadow="sm" border="1px" borderColor="gray.200" overflow="hidden">
                
                {/* Advanced Filter Bar */}
                <Flex p={4} borderBottom="1px" borderColor="gray.200" gap={4} wrap="wrap" align="center">
                     <Input placeholder="Search name or LRN..." maxW="250px" value={search} onChange={(e) => setSearch(e.target.value)} />
                     <Select maxW="150px" value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
                         <option value="">All Levels</option>
                         {[1,2,3,4,5,6].map(g => <option key={g} value={g.toString()}>Grade {g}</option>)}
                     </Select>
                     <Select maxW="200px" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                         <option value="name_asc">Name (A-Z)</option>
                         <option value="name_desc">Name (Z-A)</option>
                         <option value="avg_desc">Highest Average</option>
                     </Select>
                     <Badge colorScheme="gray" p={2} borderRadius="md" ml="auto">{filteredStudents.length} Found</Badge>
                </Flex>

                <Box overflowX="auto">
                    <Table variant="simple" size="md">
                        <Thead bg="gray.50">
                            <Tr>
                                <Th>Student Profile</Th>
                                <Th textAlign="center">Level</Th>
                                <Th textAlign="center">Gen. Avg</Th>
                                <Th textAlign="right">Actions</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {filteredStudents.map((s: any) => {
                                const avg = calculateGenAvg(s.grades);
                                return (
                                    <Tr key={s._id} _hover={{ bg: "gray.50" }}>
                                        <Td>
                                            <HStack>
                                                <Box>
                                                    <Text fontWeight="bold" color="gray.700">{s.fullname}</Text>
                                                    <Text fontSize="xs" color="gray.400">{s.studentno}</Text>
                                                </Box>
                                                <Tooltip label="Edit Info" hasArrow>
                                                    <IconButton aria-label="Edit" icon={<SettingsIcon />} size="xs" variant="ghost" onClick={() => openEditModal(s)} />
                                                </Tooltip>
                                            </HStack>
                                        </Td>
                                        <Td textAlign="center">
                                            <Badge variant="outline" colorScheme="gray">Grade {s.gradelevel}</Badge>
                                        </Td>
                                        <Td textAlign="center">
                                            {avg > 0 ? (
                                                <Badge colorScheme={avg < 75 ? "red" : "green"} px={2} borderRadius="md">{avg}</Badge>
                                            ) : <Text color="gray.300">-</Text>}
                                        </Td>
                                        <Td textAlign="right">
                                            <Button size="xs" mr={2} leftIcon={<EditIcon />} onClick={() => router.push(`/manage/${s._id}`)}>
                                                Grades
                                            </Button>
                                            <IconButton aria-label="Delete" icon={<DeleteIcon />} size="xs" colorScheme="red" variant="ghost" onClick={() => confirmDelete(s._id)} />
                                        </Td>
                                    </Tr>
                                )
                            })}
                        </Tbody>
                    </Table>
                </Box>
            </Box>
          </Box>
        </Flex>

        {/* EDIT MODAL */}
        <Modal isOpen={isEditOpen} onClose={onEditClose}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Edit Student</ModalHeader>
                <ModalCloseButton />
                <ModalBody pb={6}>
                    {editData && (
                        <VStack spacing={4}>
                             <FormControl>
                                <FormLabel>Full Name</FormLabel>
                                <Input value={editData.fullname} onChange={(e) => setEditData({...editData, fullname: e.target.value})} />
                            </FormControl>
                            <FormControl>
                                <FormLabel>LRN</FormLabel>
                                <Input value={editData.studentno} onChange={(e) => setEditData({...editData, studentno: e.target.value})} />
                            </FormControl>
                            <FormControl>
                                <FormLabel>Grade Level</FormLabel>
                                <Select value={editData.gradelevel} onChange={(e) => setEditData({...editData, gradelevel: e.target.value})}>
                                    {[1,2,3,4,5,6].map(g => <option key={g} value={g}>Grade {g}</option>)}
                                </Select>
                            </FormControl>
                        </VStack>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button colorScheme="indigo" mr={3} onClick={handleSaveEdit}>Save</Button>
                    <Button onClick={onEditClose}>Cancel</Button>
                </ModalFooter>
            </ModalContent>
        </Modal>

        {/* DELETE MODAL */}
        <AlertDialog isOpen={isDeleteOpen} leastDestructiveRef={cancelRef} onClose={onDeleteClose}>
            <AlertDialogOverlay>
            <AlertDialogContent>
                <AlertDialogHeader fontSize="lg" fontWeight="bold">Delete Student</AlertDialogHeader>
                <AlertDialogBody>Are you sure? This deletes all associated grades.</AlertDialogBody>
                <AlertDialogFooter>
                <Button ref={cancelRef} onClick={onDeleteClose}>Cancel</Button>
                <Button colorScheme="red" onClick={handleDelete} ml={3}>Delete</Button>
                </AlertDialogFooter>
            </AlertDialogContent>
            </AlertDialogOverlay>
        </AlertDialog>
      </Container>
    </Box>
  );
}