import PlayerTest from '@/features/audio-player/components/PlayerTest'
import { StepSequencer } from '@/features/sequencer/components/StepSequencer'
import React from 'react'

const page = () => {
  return (
    <div className='min-h-dvh flex flex-col justify-center p-6 '>
      {/* <PlayerTest /> */}
      <StepSequencer />
    </div>
  )
}

export default page