import React, { useState, useEffect } from 'react';
import { GameManager } from '../game/GameManager';

export const GameUI: React.FC = () => {
  const [playerStats, setPlayerStats] = useState<any>(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const updateStats = () => {
      const saveData = GameManager.getInstance().saveSystem.getSaveData();
      setPlayerStats(saveData);
    };

    updateStats();
    const interval = setInterval(updateStats, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!playerStats) return null;

  return (
    <div style={{
      position: 'absolute',
      top: '10px',
      left: '10px',
      zIndex: 1000,
      color: 'white',
      fontFamily: 'monospace',
      fontSize: '14px',
      textShadow: '1px 1px 0px rgba(0,0,0,0.8)',
      pointerEvents: 'none'
    }}>
      <div style={{
        background: 'rgba(0,0,0,0.7)',
        padding: '10px',
        borderRadius: '5px',
        pointerEvents: 'auto'
      }}>
        <div>Party: {playerStats.party?.length || 0}/3</div>
        <div>Spirits: {playerStats.capturedSpirits?.length || 0}/9</div>
        <div>Relic Shards: {playerStats.relicShards || 0}/5</div>
        
        {playerStats.relicShards >= 5 && (
          <div style={{ color: '#ffff00', marginTop: '10px' }}>
            Ready to face the Demon King!
          </div>
        )}
        
        <button 
          onClick={() => setShowMenu(!showMenu)}
          style={{
            marginTop: '10px',
            padding: '5px 10px',
            background: '#333',
            color: 'white',
            border: '1px solid #666',
            cursor: 'pointer'
          }}
        >
          Menu
        </button>
        
        {showMenu && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '0',
            background: 'rgba(0,0,0,0.9)',
            padding: '10px',
            borderRadius: '5px',
            minWidth: '200px'
          }}>
            <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
              Captured Spirits:
            </div>
            {playerStats.capturedSpirits?.map((spiritIndex: number) => (
              <div key={spiritIndex} style={{ margin: '5px 0' }}>
                Spirit {spiritIndex + 1}
              </div>
            )) || <div style={{ fontStyle: 'italic', color: '#aaa' }}>None</div>}
          </div>
        )}
      </div>
    </div>
  );
};
