import React, { useState, useEffect } from 'react';
import { GameManager } from '../game/GameManager';

export const BattleUI: React.FC = () => {
  const [battleState, setBattleState] = useState<any>(null);

  useEffect(() => {
    // This would be updated by the battle system
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    setBattleState({
      playerParty: saveData?.party || [],
      currentTurn: 0
    });
  }, []);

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
          {[0, 1, 2].map(index => (
            <button
              key={index}
              disabled={battleState.currentTurn !== 0 || !battleState.playerParty[index]}
              style={{
                padding: '15px',
                background: battleState.playerParty[index] ? '#333' : '#666',
                color: 'white',
                border: '1px solid #999',
                cursor: battleState.playerParty[index] ? 'pointer' : 'not-allowed',
                borderRadius: '5px'
              }}
              onClick={() => {
                // This would trigger the battle system
                console.log(`Spirit ${index + 1} attacks!`);
              }}
            >
              {battleState.playerParty[index] ? 
                `Spirit ${index + 1}\nAttack` : 
                'Empty'
              }
            </button>
          ))}
        </div>
        
        <div style={{ textAlign: 'center', fontSize: '16px' }}>
          {battleState.currentTurn === 0 ? 
            "Choose your spirit's action!" : 
            "Enemy is thinking..."
          }
        </div>
      </div>
    </div>
  );
};
