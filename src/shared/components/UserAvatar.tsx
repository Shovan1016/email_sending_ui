import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import { useProfileImage } from '@/features/profile/api/queries'
import { cn } from '@/shared/utils/cn'
import type { UserProfile } from '@/features/profile/api/types'

interface UserAvatarProps {
  user: Pick<UserProfile, 'firstName' | 'lastName' | 'hasProfileImage'>
  className?: string
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

/**
 * Displays a user avatar by fetching the binary image via the authenticated
 * API endpoint. Falls back to initials when no image is set.
 */
export function UserAvatar({ user, className }: UserAvatarProps) {
  const { imageUrl } = useProfileImage(user.hasProfileImage)

  return (
    <Avatar className={cn('shrink-0', className)}>
      {imageUrl && (
        <AvatarImage
          src={imageUrl}
          alt={`${user.firstName} ${user.lastName}`}
        />
      )}
      <AvatarFallback>
        {getInitials(user.firstName, user.lastName)}
      </AvatarFallback>
    </Avatar>
  )
}
