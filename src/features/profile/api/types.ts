export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  hasProfileImage: boolean
  createdAt: string
}

export interface UpdateProfilePayload {
  firstName?: string
  lastName?: string
  email?: string
}
