import {
  Box,
  Button,
  Card,
  Field,
  Heading,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const usernameInvalid = submitted && username.trim().length === 0;
  const passwordInvalid = submitted && password.trim().length === 0;

  async function handleSubmit(
    event: SubmitEvent<HTMLDivElement>,
  ): Promise<void> {
    event.preventDefault();
    setSubmitted(true);

    if (!username.trim() || !password.trim()) {
      return;
    }
    await login({ username, password });
    navigate("/dashboard");
  }

  return (
    <Box
      minH="100dvh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="gray.50"
      px={4}
    >
      <Card.Root w="full" maxW="420px" borderRadius="2xl" boxShadow="sm">
        <Card.Header pb={0}>
          <Stack gap={2} textAlign="center">
            <Heading size="lg">Welcome back</Heading>
            <Text color="gray.500">Sign in to continue</Text>
          </Stack>
        </Card.Header>

        <Card.Body>
          <Box as="form" onSubmit={handleSubmit}>
            <Stack gap={4}>
              <Field.Root required invalid={usernameInvalid}>
                <Field.Label>
                  Username
                  <Field.RequiredIndicator />
                </Field.Label>

                <Input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                />

                <Field.ErrorText>Username is required.</Field.ErrorText>
              </Field.Root>

              <Field.Root required invalid={passwordInvalid}>
                <Field.Label>
                  Password
                  <Field.RequiredIndicator />
                </Field.Label>

                <Input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  type="password"
                  autoComplete="current-password"
                />

                <Field.ErrorText>Password is required.</Field.ErrorText>
              </Field.Root>

              <Button type="submit" colorPalette="blue" size="lg" w="full">
                Sign in
              </Button>
            </Stack>
          </Box>
        </Card.Body>
      </Card.Root>
    </Box>
  );
}
