import { useState } from "react";
import { Box, Button, Flex, FormControl, FormLabel, Heading, Input, Text, VStack, Link, useToast } from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/router";

export default function Register() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.post("http://localhost:5000/register", formData);
      toast({ title: "Account Created", description: "You can now sign in.", status: "success", position: "top" });
      router.push("/login");
    } catch (err: any) {
      toast({ 
        title: "Registration Failed", 
        description: err.response?.data?.error || "Server Error", 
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
        bgImage="url('https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=2070&auto=format&fit=crop')"
        bgSize="cover"
        bgPosition="center"
        position="relative"
      >
        <Box position="absolute" inset="0" bg="blackAlpha.500" />
        <Box position="absolute" bottom="10" left="10" color="white" maxW="md">
            <Heading size="2xl" mb={4}>Join Us.</Heading>
            <Text fontSize="lg" fontWeight="medium">Start managing your classes with precision and ease today.</Text>
        </Box>
      </Box>

      {/* Right Side - The Form */}
      <Flex w={{ base: "100%", lg: "50%" }} bg="white" align="center" justify="center" p={8}>
        <Box w="full" maxW="md">
          <VStack spacing={8} align="flex-start" w="full">
            <Box>
              <Heading size="xl" letterSpacing="tight" color="gray.900">Create Account</Heading>
              <Text color="gray.500" mt={2}>Get your free educator account setup.</Text>
            </Box>

            <Box w="full" as="form" onSubmit={handleRegister}>
              <VStack spacing={4}>
                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="medium">Username</FormLabel>
                  <Input type="text" size="lg" onChange={e => setFormData({...formData, username: e.target.value})} focusBorderColor="indigo.500" />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="medium">Email</FormLabel>
                  <Input type="email" size="lg" onChange={e => setFormData({...formData, email: e.target.value})} focusBorderColor="indigo.500" />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="medium">Password</FormLabel>
                  <Input type="password" size="lg" onChange={e => setFormData({...formData, password: e.target.value})} focusBorderColor="indigo.500" />
                </FormControl>

                <Button type="submit" w="full" size="lg" colorScheme="blue" bg="blue.500" _hover={{ bg: "blue.700" }} isLoading={isLoading} mt={4}>
                  Register
                </Button>
              </VStack>
            </Box>

            <Text fontSize="sm" color="gray.600" w="full" textAlign="center">
              Already have an account? <Link color="indigo.600" fontWeight="semibold" href="/login">Sign in</Link>
            </Text>
          </VStack>
        </Box>
      </Flex>
    </Flex>
  );
}