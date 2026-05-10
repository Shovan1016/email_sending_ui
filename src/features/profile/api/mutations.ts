import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authClient } from '@/core/auth/authClient'
import { profileKeys } from './queries'
import type { UpdateProfilePayload, UserProfile } from './types'

// ─── Update profile ───────────────────────────────────────────────────────

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const { data } = await authClient.put<UserProfile>('/user/profile', payload)
      return data
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(profileKeys.detail(), updatedUser)
    },
  })
}

// ─── Upload avatar ────────────────────────────────────────────────────────

export function useUploadAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      await authClient.post('/user/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
    onSuccess: () => {
      // Mark that the user now has an image
      queryClient.setQueryData<UserProfile>(profileKeys.detail(), (prev) =>
        prev ? { ...prev, hasProfileImage: true } : prev,
      )
      // Force a fresh fetch of the binary so the new image is displayed
      void queryClient.invalidateQueries({ queryKey: profileKeys.image() })
    },
  })
}

// ─── Delete avatar ────────────────────────────────────────────────────────

export function useDeleteAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await authClient.delete('/user/profile-image')
    },
    onSuccess: () => {
      // Flip the flag in the profile cache
      queryClient.setQueryData<UserProfile>(profileKeys.detail(), (prev) =>
        prev ? { ...prev, hasProfileImage: false } : prev,
      )
      // Drop the cached blob so the next enable=true won't show stale data
      queryClient.removeQueries({ queryKey: profileKeys.image() })
    },
  })
}
