import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStore, saveStore } from '../api/helpers';
import { Presentation } from '../utils/types';
import { Button } from '../components/common/Button';
import { NewPresentationModal } from '../components/NewPresentationModal';
import * as S from './DashboardStyles';

export const DashboardPage: React.FC = () => {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  const fetchPresentations = async () => {
    if (!token) return;
    try {
      const store = await getStore(token);
      setPresentations(store.store?.presentations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (name: string, description: string, thumbnail: string) => {
    const newPres: Presentation = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      description,
      thumbnail,
      slides: [{ id: 'slide-1', elements: [] }],
    };

    const updated = [...presentations, newPres];
    try {
      await saveStore(token!, { presentations: updated });
      setPresentations(updated);
    } catch (err) {
      alert(err);
    }
  };

  useEffect(() => {
    fetchPresentations();
  }, [token]);

  return (
    <S.DashboardContainer>
      <S.Header>
        <h1>My Presentations</h1>
        <Button onClick={() => setIsModalOpen(true)}>New Presentation</Button>
      </S.Header>
      
      <NewPresentationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreate={handleCreate} 
      />

      <S.PresentationGrid>
        {presentations.map(p => (
          <S.Card key={p.id} onClick={() => navigate(`/presentation/${p.id}/1`)}>
            <S.CardThumbnail $src={p.thumbnail} />
            <S.CardContent>
              <S.CardTitle>{p.name}</S.CardTitle>
              {p.description && (
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.description}
                </div>
              )}
              <div style={{ fontSize: '0.8rem', color: '#888' }}>
                {p.slides.length} slide{p.slides.length !== 1 ? 's' : ''}
              </div>
            </S.CardContent>
          </S.Card>
        ))}
      </S.PresentationGrid>
    </S.DashboardContainer>
  );
};
