import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import {
  Box, Button, Container, Flex, Heading, Input, Table, Thead, Tbody, Tr, Th, Td,
  Text, VStack, HStack, Select, Badge, IconButton, FormControl, FormLabel, useToast,
  AlertDialog, AlertDialogBody, AlertDialogFooter, AlertDialogHeader, AlertDialogContent, AlertDialogOverlay,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton,
  useDisclosure, Tooltip
} from "@chakra-ui/react";
import { DeleteIcon, EditIcon, AddIcon, SettingsIcon } from "@chakra-ui/icons";
import axios from "axios";
import { useRouter } from "next/router";

const API_URL = "http://localhost:5000/students";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ fullname: "", studentno: "", gradelevel: "1" });
  
  // EDIT Modal State
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const [editData, setEditData] = useState<any>(null);

  // DELETE Alert State
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const toast = useToast();
  const router = useRouter();

  // Check Auth & Fetch Data
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    } else {
      fetchStudents(token);
    }
  }, []);

  const fetchStudents = async (token: string) => {
    try {
      const { data } = await axios.get(API_URL, { headers: { Authorization: token } });
      setStudents(data);
    } catch (err) {
      console.error(err);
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

  // --- EDIT FUNCTIONS ---
  const openEditModal = (student: any) => {
    setEditData(student);
    onEditOpen();
  };

  const handleSaveEdit = async () => {
    const token = localStorage.getItem("token");
    if (!token || !editData) return;

    try {
      // Call the new PUT route
      await axios.put(`${API_URL}/${editData._id}`, {
        fullname: editData.fullname,
        studentno: editData.studentno,
        gradelevel: editData.gradelevel
      }, { headers: { Authorization: token } });

      toast({ title: "Student details updated.", status: "success" });
      fetchStudents(token);
      onEditClose();
    } catch (err) {
      toast({ title: "Error updating student", status: "error" });
    }
  };

  // --- DELETE FUNCTIONS ---
  const confirmDelete = (id: string) => {
    setDeleteId(id);
    onDeleteOpen();
  };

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
    let total = 0;
    let count = 0;
    grades.forEach(g => {
        const quarters = [g.q1, g.q2, g.q3, g.q4].filter(q => q !== null);
        if (quarters.length > 0) {
            const subjectAvg = quarters.reduce((a, b) => a + b, 0) / quarters.length;
            total += subjectAvg;
            count++;
        }
    });
    return count === 0 ? 0 : (total / count).toFixed(2);
  };

  const filteredStudents = students.filter((s: any) => 
    s.fullname.toLowerCase().includes(search.toLowerCase()) || s.studentno.includes(search)
  );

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
          <Button colorScheme="red" variant="ghost" size="sm" onClick={handleLogout}>Sign Out</Button>
        </Flex>
      </Box>

      <Container maxW="container.xl" mt={8}>
        <Flex gap={6} direction={{ base: "column", lg: "row" }}>
          
          {/* Add Form */}
          <Box w={{ base: "100%", lg: "30%" }}>
             <Box bg="white" p={6} borderRadius="xl" shadow="sm" border="1px" borderColor="gray.200" position="sticky" top="20px">
                <Heading size="md" mb={6} display="flex" alignItems="center" gap={2}>
                    <AddIcon color="indigo.500" boxSize={4}/> Add New Student
                </Heading>
                <VStack spacing={4}>
                    <FormControl>
                        <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Full Name</FormLabel>
                        <Input placeholder="Last Name, First Name M.I." 
                               value={formData.fullname}
                               onChange={e => setFormData({...formData, fullname: e.target.value})} />
                    </FormControl>
                    <HStack w="full">
                        <FormControl>
                            <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">ID No.</FormLabel>
                            <Input placeholder="LRN" 
                                   value={formData.studentno}
                                   onChange={e => setFormData({...formData, studentno: e.target.value})} />
                        </FormControl>
                        <FormControl>
                            <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Level</FormLabel>
                            <Select value={formData.gradelevel} onChange={e => setFormData({...formData, gradelevel: e.target.value})}>
                                {[1,2,3,4,5,6].map(g => <option key={g} value={g}>Grade {g}</option>)}
                            </Select>
                        </FormControl>
                    </HStack>
                    <Button w="full" colorScheme="purple" onClick={handleAddStudent}>Create Record</Button>
                </VStack>
             </Box>
          </Box>

          {/* Table */}
          <Box w={{ base: "100%", lg: "70%" }}>
            <Box bg="white" borderRadius="xl" shadow="sm" border="1px" borderColor="gray.200" overflow="hidden">
                <Flex p={4} borderBottom="1px" borderColor="gray.200" justify="space-between" align="center">
                     <Input placeholder="Search by name..." maxW="300px" value={search} onChange={(e) => setSearch(e.target.value)} />
                     <Badge colorScheme="gray" p={2} borderRadius="full">{filteredStudents.length} Students</Badge>
                </Flex>

                <Table variant="simple">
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
                                            {/* Edit Button Next to Name */}
                                            <Tooltip label="Edit Name/Info" hasArrow>
                                                <IconButton 
                                                    aria-label="Edit Info" 
                                                    icon={<SettingsIcon />} 
                                                    size="xs" 
                                                    variant="ghost"
                                                    colorScheme="blue"
                                                    onClick={() => openEditModal(s)}
                                                />
                                            </Tooltip>
                                        </HStack>
                                    </Td>
                                    <Td textAlign="center">
                                        <Badge variant="outline" colorScheme="gray">Grade {s.gradelevel}</Badge>
                                    </Td>
                                    <Td textAlign="center">
                                        {Number(avg) > 0 ? (
                                            <Badge colorScheme={Number(avg) < 75 ? "red" : "green"} fontSize="sm" px={2} borderRadius="md">
                                                {avg}
                                            </Badge>
                                        ) : <Text color="gray.300">-</Text>}
                                    </Td>
                                    <Td textAlign="right">
                                        <Button size="xs" mr={2} leftIcon={<EditIcon />} 
                                                onClick={() => router.push(`/manage/${s._id}`)}>
                                            Grades
                                        </Button>
                                        <IconButton aria-label="Delete" icon={<DeleteIcon />} size="xs" colorScheme="red" variant="ghost" 
                                                    onClick={() => confirmDelete(s._id)} />
                                    </Td>
                                </Tr>
                            )
                        })}
                    </Tbody>
                </Table>
            </Box>
          </Box>
        </Flex>

        {/* EDIT MODAL */}
        <Modal isOpen={isEditOpen} onClose={onEditClose}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Edit Student Info</ModalHeader>
                <ModalCloseButton />
                <ModalBody pb={6}>
                    {editData && (
                        <VStack spacing={4}>
                             <FormControl>
                                <FormLabel>Full Name</FormLabel>
                                <Input value={editData.fullname} 
                                       onChange={(e) => setEditData({...editData, fullname: e.target.value})} />
                            </FormControl>
                            <FormControl>
                                <FormLabel>ID / LRN</FormLabel>
                                <Input value={editData.studentno} 
                                       onChange={(e) => setEditData({...editData, studentno: e.target.value})} />
                            </FormControl>
                            <FormControl>
                                <FormLabel>Grade Level</FormLabel>
                                <Select value={editData.gradelevel} 
                                        onChange={(e) => setEditData({...editData, gradelevel: e.target.value})}>
                                    {[1,2,3,4,5,6].map(g => <option key={g} value={g}>Grade {g}</option>)}
                                </Select>
                            </FormControl>
                        </VStack>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button colorScheme="blue" mr={3} onClick={handleSaveEdit}>
                        Save Changes
                    </Button>
                    <Button onClick={onEditClose}>Cancel</Button>
                </ModalFooter>
            </ModalContent>
        </Modal>

        {/* DELETE MODAL */}
        <AlertDialog isOpen={isDeleteOpen} leastDestructiveRef={cancelRef} onClose={onDeleteClose}>
            <AlertDialogOverlay>
            <AlertDialogContent>
                <AlertDialogHeader fontSize="lg" fontWeight="bold">Delete Student</AlertDialogHeader>
                <AlertDialogBody>
                Are you sure? This action cannot be undone and will delete all grades associated with this student.
                </AlertDialogBody>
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