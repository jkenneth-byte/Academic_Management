import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  Box, Button, Container, Flex, Heading, Input, Table, Thead, Tbody, Tr, Th, Td,
  Text, useToast, HStack
} from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import axios from "axios";

export default function ManageGrades() {
  const router = useRouter();
  const { id } = router.query;
  const [student, setStudent] = useState<any>(null);
  const toast = useToast();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
        router.push("/login");
    } else if (id) {
        fetchStudent(token);
    }
  }, [id]);

  const fetchStudent = async (token: string) => {
    try {
        const { data } = await axios.get(`http://localhost:5000/students/${id}`, { 
            headers: { Authorization: token } 
        });
        setStudent(data);
    } catch (err) {
        console.error(err);
    }
  };

  const handleGradeChange = (index: number, field: string, value: string) => {
    const updatedGrades = [...student.grades];
    // Convert empty string to null, otherwise float
    updatedGrades[index][field] = value === "" ? null : parseFloat(value);
    setStudent({ ...student, grades: updatedGrades });
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(`http://localhost:5000/students/${id}/grades`, 
        { grades: student.grades }, 
        { headers: { Authorization: token } }
      );
      
      // Show success message
      toast({ title: "Grades saved successfully!", status: "success", duration: 2000 });
      
      // Redirect back to Dashboard immediately
      router.push("/"); 
      
    } catch (err) {
      toast({ title: "Error saving grades", status: "error" });
    }
  };

  // Auto-Compute Logic
  const getComputedAvg = (g: any) => {
    if (g.q1 != null && g.q2 != null && g.q3 != null && g.q4 != null) {
        const avg = (parseFloat(g.q1) + parseFloat(g.q2) + parseFloat(g.q3) + parseFloat(g.q4)) / 4;
        return avg.toFixed(2);
    }
    return "-";
  };

  if (!student) return <Box p={10}>Loading...</Box>;

  return (
    <Box bg="gray.50" minH="100vh" py={10}>
      <Container maxW="container.lg">
        <Button leftIcon={<ArrowBackIcon />} variant="ghost" mb={6} onClick={() => router.push("/")}>
            Back to Dashboard
        </Button>

        <Box bg="white" p={6} borderRadius="xl" shadow="sm" mb={6} display="flex" justifyContent="space-between">
            <HStack spacing={4}>
                <Box bg="purple.100" w="50px" h="50px" borderRadius="full" display="flex" alignItems="center" justifyContent="center" fontWeight="bold" color="purple.600" fontSize="xl">
                    {student.fullname[0]}
                </Box>
                <Box>
                    <Heading size="md">{student.fullname}</Heading>
                    <Text color="gray.500" fontSize="sm">{student.studentno} • Grade {student.gradelevel}</Text>
                </Box>
            </HStack>
        </Box>

        <Box bg="white" borderRadius="xl" shadow="sm" overflow="hidden">
            <Table>
                <Thead bg="gray.50">
                    <Tr>
                        <Th>Subject</Th>
                        <Th textAlign="center">Q1</Th>
                        <Th textAlign="center">Q2</Th>
                        <Th textAlign="center">Q3</Th>
                        <Th textAlign="center">Q4</Th>
                        <Th textAlign="center" bg="purple.50" color="purple.700">Final</Th>
                    </Tr>
                </Thead>
                <Tbody>
                    {student.grades.map((g: any, i: number) => (
                        <Tr key={i}>
                            <Td fontWeight="medium">{g.subject}</Td>
                            {['q1', 'q2', 'q3', 'q4'].map(q => (
                                <Td key={q} p={2}>
                                    <Input 
                                        type="number" textAlign="center" variant="filled" size="sm"
                                        placeholder="-"
                                        value={g[q] ?? ""} 
                                        onChange={(e) => handleGradeChange(i, q, e.target.value)} 
                                    />
                                </Td>
                            ))}
                            <Td textAlign="center" bg="purple.50" fontWeight="bold" color="purple.700">
                                {getComputedAvg(g)}
                            </Td>
                        </Tr>
                    ))}
                </Tbody>
            </Table>
            <Flex justify="flex-end" p={4} bg="gray.50">
                <Button colorScheme="purple" onClick={handleSave}>Save & Return</Button>
            </Flex>
        </Box>
      </Container>
    </Box>
  );
}