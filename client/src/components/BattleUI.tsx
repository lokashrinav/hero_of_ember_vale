import React, { useState, useEffect } from 'react';
import { GameManager } from '../game/GameManager';
import { SPIRITS_DATA } from '../game/data/GameData';

export const BattleUI: React.FC = () => {
  const [battleState, setBattleState] = useState<any>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [battleEnded, setBattleEnded] = useState(false);

  useEffect(() => {
    // This would be updated by the battle system
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    setBattleState({
      playerParty: saveData?.party || [],
      currentTurn: 0
    });
    
    // Listen for battle events
    const game = GameManager.getInstance().getCurrentGame();
    if (game) {
      const battleScene = game.scene.getScene('BattleScene');
      if (battleScene) {
        // Set up communication with battle scene
        (window as any).battleUI = {
          setTurn: (turn: number) => {
            if (turn === -1) {
              setBattleEnded(true);  // Battle has ended
              setIsPlayerTurn(false);
            } else {
              setIsPlayerTurn(turn === 0);
              setBattleEnded(false);
            }
          }
        };
      }
    }
  }, []);

  const handleAttack = (index: number) => {
    if (!isPlayerTurn || !battleState.playerParty[index]) return;
    
    const game = GameManager.getInstance().getCurrentGame();
    if (game) {
      const battleScene = game.scene.getScene('BattleScene') as any;
      if (battleScene && battleScene.battleSystem) {
        battleScene.battleSystem.playerAttack(index);
        // Don't set isPlayerTurn here - let the battle system control it
      }
    }
  };

  const handleEscape = () => {
    const game = GameManager.getInstance().getCurrentGame();
    if (game) {
      const battleScene = game.scene.getScene('BattleScene') as any;
      if (battleScene && battleScene.fleeBattle) {
        battleScene.fleeBattle();
      }
    }
  };

  if (!battleState) return null;

  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      right: '20px',
      zIndex: 1000,
      color: 'white',
      fontFamily: 'monospace'
    }}>
      <div style={{
        background: 'rgba(0,0,0,0.9)',
        padding: '20px',
        borderRadius: '10px',
        border: '2px solid #666'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '10px',
          marginBottom: '20px'
        }}>
          {[0, 1, 2].map(index => {
            const saveData = GameManager.getInstance().saveSystem.getSaveData();
            const spiritIndex = saveData?.party?.[index];
            const spiritData = spiritIndex !== undefined ? SPIRITS_DATA[spiritIndex] : null;
            
            return (
              <button
                key={index}
                disabled={!isPlayerTurn || battleEnded || !battleState.playerParty[index]}
                style={{
                  padding: '15px',
                  background: battleState.playerParty[index] ? 
                    (isPlayerTurn && !battleEnded ? '#4444ff' : '#333') : '#666',
                  color: 'white',
                  border: '1px solid #999',
                  cursor: battleState.playerParty[index] && isPlayerTurn && !battleEnded ? 'pointer' : 'not-allowed',
                  borderRadius: '5px',
                  fontSize: '14px',
                  fontFamily: 'monospace',
                  whiteSpace: 'pre-line'
                }}
                onClick={() => handleAttack(index)}
              >
                {battleState.playerParty[index] ? 
                  `${spiritData?.name || `Spirit ${index + 1}`}\nAttack` : 
                  'Empty'
                }
              </button>
            );
          })}
        </div>
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div style={{ fontSize: '16px' }}>
            {battleEnded ? 
              "Victory!" :
              (isPlayerTurn ? 
                "Choose your spirit's action!" : 
                "Enemy is attacking...")
            }
          </div>
          <button
            style={{
              padding: '10px 20px',
              background: '#8B0000',
              color: 'white',
              border: '1px solid #ff6666',
              cursor: 'pointer',
              borderRadius: '5px',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
            onClick={handleEscape}
          >
            RUN
          </button>
        </div>
      </div>
    </div>
  );
};
