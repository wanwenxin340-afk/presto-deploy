import styled from 'styled-components';
import { motion } from 'framer-motion';

export const EditContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px);
  padding: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.background};
`;

export const TopBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

export const TitleSection = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const PresentationTitle = styled.h1`
  font-size: 1.5rem;
  margin: 0;
`;

export const MainContent = styled.div`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.lg};
  min-height: 0;
`;

export const SlideWorkspace = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
`;

export const SlideCanvas = styled.div`
  width: 100%;
  max-width: 800px;
  aspect-ratio: 16 / 9;
  background-color: #eee;
  box-shadow: ${({ theme }) => theme.shadows.md};
  position: relative;
  overflow: hidden;
`;

export const SlideContent = styled(motion.div)<{ $background?: string; $bgType?: string }>`
  width: 100%;
  height: 100%;
  background-color: ${({ $background, $bgType }) => 
    $bgType === 'solid' ? $background : 'white'};
  background-image: ${({ $background, $bgType }) => 
    $bgType === 'gradient' ? $background : ($bgType === 'image' ? `url(${$background})` : 'none')};
  background-size: cover;
  position: absolute;
  top: 0;
  left: 0;
`;

export const SlideNumber = styled.div`
  position: absolute;
  bottom: ${({ theme }) => theme.spacing.md};
  left: ${({ theme }) => theme.spacing.md};
  font-size: 1.25rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.secondary};
`;

export const Controls = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing.md};
`;

export const Sidebar = styled.div`
  width: 200px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;
