import { useState } from 'react'
import SplashScreen from './components/SplashScreen'
import Onboarding from './components/Onboarding'
import App from './App'

const DONE_KEY = 'timerstack-pro_onboarded_v1'
type Phase = 'splash' | 'onboard' | 'app'

export default function AppWrapper() {
  const [phase, setPhase] = useState<Phase>('splash')
  const features = ["Run multiple timers", "Preset timer templates", "Audio and visual alerts", "Timer history log"]
  return (
    <>
      {phase === 'splash' && <SplashScreen onDone={()=>setPhase(localStorage.getItem(DONE_KEY)?'app':'onboard')} color1="#f59e0b" color2="#d97706" emoji="⏰" name="TimerStack Pro" tagline="Multi-timer and countdown manager"/>}
      {phase === 'onboard' && <Onboarding onDone={()=>{localStorage.setItem(DONE_KEY,'1');setPhase('app')}} color1="#f59e0b" emoji="⏰" name="TimerStack Pro" features={features}/>}
      {phase === 'app' && <App/>}
    </>
  )
}