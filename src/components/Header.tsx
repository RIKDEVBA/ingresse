// src/components/Header.tsx
import { Box, Flex, Heading, Container, Button } from '@chakra-ui/react';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

export function Header() {
  const { cartItems, total } = useCart();
  
  return (
    <Box as="header" bg="rgba(0,0,0,0.9)" color="white" py={4} position="sticky" top={0} zIndex={10}>
      <Container maxW="container.xl">
        <Flex justify="space-between" align="center">
          <Link href="/" passHref>
            <Heading as="h1" size="md" cursor="pointer">PIRATA FESTIVAL</Heading>
          </Link>
          
          {cartItems.length > 0 && (
            <Box>
              <Link href="/checkout" passHref>
                <Button as="a" size="sm" colorScheme="yellow" variant="solid">
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)} item(s) • R$ {total.toFixed(2)}
                </Button>
              </Link>
            </Box>
          )}
        </Flex>
      </Container>
    </Box>
  );
}
