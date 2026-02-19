import { useState } from "react";
import { Box, Button, Flex, Heading, Input, Text, useToast, VStack, Link } from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/router";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const toast = useToast();
  const router = useRouter();

  const handleLogin = async () => {
    try {
      const { data } = await axios.post("http://localhost:5000/login", { username, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      toast({ title: "Welcome back!", status: "success", duration: 2000 });
      router.push("/");
    } catch (err: any) {
      toast({ 
        title: "Error", 
        description: err.response?.data?.error || "Login failed", 
        status: "error" 
      });
    }
  };

  return (
    <Flex minH="100vh">
      {/* Left Side - Image */}
      <Flex w={{ base: "0%", lg: "50%" }} 
            bgImage="url('https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80')"
            bgSize="cover" bgPos="center" position="relative"
            justify="center" align="center" direction="column" display={{base:"none", lg:"flex"}}>
        {/* Dark Overlay for text readability */}
        <Box position="absolute" top="0" left="0" w="full" h="full" bg="blackAlpha.600" />
        
        <Box position="relative" zIndex={1} textAlign="center" color="white" px={8}>
            <Heading size="2xl" mb={4}>GradeSys Pro</Heading>
            <Text fontSize="xl" fontWeight="light">Empowering educators with seamless grade management.</Text>
        </Box>
      </Flex>

      {/* Right Side - Form */}
      <Flex w={{ base: "100%", lg: "50%" }} justify="center" align="center" bg="gray.50">
        <Box w="full" maxW="md" bg="white" p={8} borderRadius="xl" shadow="lg">
          <Heading mb={6} textAlign="center">Welcome Back!</Heading>
          <VStack spacing={4}>
            <Input placeholder="Username" size="lg" value={username} onChange={e => setUsername(e.target.value)} />
            <Input type="password" placeholder="Password" size="lg" value={password} onChange={e => setPassword(e.target.value)} />
            <Button w="full" size="lg" colorScheme="purple" onClick={handleLogin}>Sign In</Button>
          </VStack>
          <Text mt={6} textAlign="center" color="gray.500">
            Don't have an account? <Link color="purple.500" fontWeight="bold" href="/register">Create one</Link>
          </Text>
        </Box>
      </Flex>
    </Flex>
  );
}