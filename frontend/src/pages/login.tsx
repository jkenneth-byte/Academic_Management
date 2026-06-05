import { useState } from "react";
import { Box, Button, Flex, FormControl, FormLabel, Heading, Input, Text, VStack, Link, useToast } from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/router";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { data } = await axios.post("http://localhost:5000/login", { username, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      router.push("/");
    } catch (err: any) {
      toast({ 
        title: "Authentication Failed", 
        description: err.response?.data?.error || "Check your credentials.", 
        status: "error",
        position: "top"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Flex minH="100vh">
      {/* Left Side - The Image */}
      <Box 
        w={{ base: "0%", lg: "50%" }} 
        display={{ base: "none", lg: "block" }}
        bgImage="url('https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2070&auto=format&fit=crop')"
        bgSize="cover"
        bgPosition="center"
        position="relative"
      >
        {/* Optional: A subtle dark overlay to make any text on the image pop */}
        <Box position="absolute" inset="0" bg="blackAlpha.400" />
        <Box position="absolute" bottom="10" left="10" color="white" maxW="md">
            <Heading size="2xl" mb={4}>GradeSys Pro</Heading>
            <Text fontSize="lg" fontWeight="medium">The modern standard for student management and grade computation.</Text>
        </Box>
      </Box>

      {/* Right Side - The Form */}
      <Flex w={{ base: "100%", lg: "50%" }} bg="white" align="center" justify="center" p={8}>
        <Box w="full" maxW="md">
          <VStack spacing={8} align="flex-start" w="full">
            <Box>
              <Heading size="xl" letterSpacing="tight" color="gray.900">Welcome Back</Heading>
              <Text color="gray.500" mt={2}>Log in to your educator account.</Text>
            </Box>

            <Box w="full" as="form" onSubmit={handleLogin}>
              <VStack spacing={5}>
                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="medium">Username</FormLabel>
                  <Input type="text" size="lg" value={username} onChange={e => setUsername(e.target.value)} focusBorderColor="indigo.500" />
                </FormControl>
                
                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="medium">Password</FormLabel>
                  <Input type="password" size="lg" value={password} onChange={e => setPassword(e.target.value)} focusBorderColor="indigo.500" />
                </FormControl>
                
                <Button type="submit" w="full" size="lg" colorScheme="blue" bg="blue.500" _hover={{ bg: "blue.700" }} isLoading={isLoading} mt={4}>
                  Sign In
                </Button>
              </VStack>
            </Box>

            <Text fontSize="sm" color="gray.600" w="full" textAlign="center">
              Don't have an account? <Link color="indigo.600" fontWeight="semibold" href="/register">Sign up</Link>
            </Text>
          </VStack>
        </Box>
      </Flex>
    </Flex>
  );
}