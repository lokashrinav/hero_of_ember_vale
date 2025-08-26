import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { GameManager } from "./game/GameManager";
import { GameUI } from "./components/GameUI";
import { BattleUI } from "./components/BattleUI";
import { useGame } from "./lib/stores/useGame";
import "@fontsource/inter";
import "./index.css";

function App() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { phase } = useGame();
  const [gameState, setGameState] = useState<string>('menu');
  const [showBattleUI, setShowBattleUI] = useState(false);
  const [gameKey, setGameKey] = useState(Date.now());

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    // Initialize Phaser game with new square dimensions
    gameRef.current = GameManager.getInstance().init(containerRef.current);
    
    // Listen for game state changes
    GameManager.getInstance().on('stateChange', (newState: string) => {
      setGameState(newState);
      setShowBattleUI(newState === 'battle');
    });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [gameKey]);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative', 
      overflow: 'hidden',
      background: '#1a1a1a',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      {/* Phaser Game Container - Fixed 640x640 square */}
      <div 
        ref={containerRef} 
        style={{ 
          width: '640px', 
          height: '640px',
          background: '#000',
          border: '2px solid #333'
        }} 
      />
      
      {/* React UI Overlay */}
      {gameState !== 'menu' && <GameUI />}
      {showBattleUI && <BattleUI />}
      
      {/* Loading indicator */}
      {gameState === 'loading' && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontSize: '24px',
          fontFamily: 'Inter, sans-serif'
        }}>
          Loading Hero of Ember Vale...
        </div>
      )}
    </div>
  );
}

export default App;
