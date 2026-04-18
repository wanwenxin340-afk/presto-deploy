import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '../components/common/Button';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  text-align: center;
  background-color: ${({ theme }) => theme.colors.background};
`;

const Hero = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

const Title = styled.h1`
  font-size: 4rem;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  color: ${({ theme }) => theme.colors.secondary};
  max-width: 600px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const LandingPage: React.FC = () => {
  return (
    <Container>
      <Hero>
        <Title>Presto 🪄</Title>
        <Subtitle>
          An alternative to slides.com that is a lean, lightweight app that is a lot more enjoyable and interesting to use.
        </Subtitle>
      </Hero>
      <ButtonGroup>
        <Link to="/login">
          <Button>Login</Button>
        </Link>
        <Link to="/register">
          <Button $variant="secondary">Register</Button>
        </Link>
      </ButtonGroup>
    </Container>
  );
};
