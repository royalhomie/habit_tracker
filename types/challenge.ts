export interface Challenge {
  id: string
  title: string
  description: string
  icon: string
  type: "weekly" | "monthly"
  difficulty: "easy" | "medium" | "hard"
  target: number
  unit: string
  startDate: string
  endDate: string
  participants: number
  status: "active" | "completed" | "upcoming"
  rewards: ChallengeReward[]
  rules: string[]
}

export interface ChallengeReward {
  id: string
  name: string
  points: number
  description: string
}

export interface ChallengeProgress {
  joined: boolean
  current: number
  completed: boolean
  claimedRewards: string[]
}
