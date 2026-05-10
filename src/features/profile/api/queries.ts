import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { authClient } from '@/core/auth/authClient'
import { tokenStore } from '@/core/auth/tokenStore'
import type { UserProfile } from './types'

export const profileKeys = {
  all: ['profile'] as const,
  detail: () => [...profileKeys.all, 'detail'] as const,
  image: () => [...profileKeys.all, 'image'] as const,
}

async function fetchProfile(): Promise<UserProfile> {
  const { data } = await authClient.get<UserProfile>('/user/profile')
  return data
}

/**
 * useProfile — primary source of truth for the current user.
 *
 * Enabled only when a session exists (refresh token in localStorage).
 * On page refresh, the access token is gone; the 401 interceptor will
 * silently refresh it and retry this request automatically.
 */
export function useProfile() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: fetchProfile,
    enabled: tokenStore.hasSession(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/**
 * useProfileImage — fetches GET /user/profile-image as a binary blob.
 *
 * Because the endpoint requires an Authorization header, we can't use a plain
 * <img src> — we must fetch via axios and create an object URL from the blob.
 * The URL is revoked automatically when the blob changes or the hook unmounts.
 *
 * @param enabled  Pass `user.hasProfileImage` to skip the fetch when no image exists.
 */
export function useProfileImage(enabled: boolean) {
  const query = useQuery({
    queryKey: profileKeys.image(),
    queryFn: async () => {
      const res = await authClient.get<Blob>('/user/profile-image', {
        responseType: 'blob',
      })
      return res.data
    },
    enabled,
    staleTime: 10 * 60 * 1000,
    retry: false,
  })

  const [objectUrl, setObjectUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!query.data) {
      setObjectUrl(null)
      return
    }
    const url = URL.createObjectURL(query.data)
    setObjectUrl(url)
    // Revoke the previous URL when the blob changes or the component unmounts
    return () => URL.revokeObjectURL(url)
  }, [query.data])

  return {
    imageUrl: objectUrl,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
  }
}
