import { useState } from "react";
import { Box, Button, Flex, Heading, Input, Text, useToast, VStack, Link } from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/router";

export default function Register() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const toast = useToast();
  const router = useRouter();

  const handleRegister = async () => {
    try {
      await axios.post("http://localhost:5000/register", formData);
      toast({ title: "Account Created!", status: "success" });
      router.push("/login");
    } catch (err: any) {
      // Show the actual error message coming from the backend
      toast({ 
        title: "Registration Failed", 
        description: err.response?.data?.error || "Server Error", 
        status: "error" 
      });
    }
  };

  return (
    <Flex minH="100vh">
      {/* Left Side - Image */}
      <Flex w={{ base: "0%", lg: "50%" }} 
            bgImage="url('https://images.unsplash.com/photo-1503676260728-1c00da094a0b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80')"
            bgSize="cover" bgPos="center" position="relative"
            justify="center" align="center" direction="column" display={{base:"none", lg:"flex"}}>
        {/* Dark Overlay */}
        <Box position="absolute" top="0" left="0" w="full" h="full" bg="blackAlpha.600" />
        
        <Box position="relative" zIndex={1} textAlign="center" color="white" px={8}>
            <Heading size="2xl" mb={4}>Join Us.</Heading>
            <Text fontSize="xl" fontWeight="light">Create an account to start managing classes.</Text>
        </Box>
      </Flex>

      {/* Right Side - Form */}
      <Flex w={{ base: "100%", lg: "50%" }} justify="center" align="center" bg="gray.50">
        <Box w="full" maxW="md" bg="white" p={8} borderRadius="xl" shadow="lg">
          <Heading mb={6} textAlign="center">Create Account</Heading>
          <VStack spacing={4}>
            <Input placeholder="Username" size="lg" onChange={e => setFormData({...formData, username: e.target.value})} />
            <Input placeholder="Email Address" size="lg" onChange={e => setFormData({...formData, email: e.target.value})} />
            <Input type="password" placeholder="Password" size="lg" onChange={e => setFormData({...formData, password: e.target.value})} />
            <Button w="full" size="lg" colorScheme="purple" onClick={handleRegister}>Register Account</Button>
          </VStack>
          <Text mt={6} textAlign="center" color="gray.500">
            Already have an account? <Link color="purple.500" fontWeight="bold" href="/login">Login here</Link>
          </Text>
        </Box>
      </Flex>
    </Flex>
  );
}