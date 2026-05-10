import { createFileRoute, redirect } from '@tanstack/react-router'
import { tokenStore } from '@/core/auth/tokenStore'
import { useRef, useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Loader2, Upload, Camera, Trash2 } from 'lucide-react'
import { useAuth } from '@/core/providers/AuthContext'
import { useProfileImage } from '@/features/profile/api/queries'
import { useUpdateProfile, useUploadAvatar, useDeleteAvatar } from '@/features/profile/api/mutations'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form'

// ─── Validation ───────────────────────────────────────────────────────────

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Enter a valid email address'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

// ─── Route ────────────────────────────────────────────────────────────────

export const Route = createFileRoute('/profile')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated && !tokenStore.hasSession()) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
  component: ProfilePage,
})

// ─── Avatar Upload Component ──────────────────────────────────────────────

interface AvatarUploadProps {
  firstName: string
  lastName: string
  hasProfileImage: boolean
}

function AvatarUpload({ firstName, lastName, hasProfileImage }: AvatarUploadProps) {
  const { imageUrl, isFetching: isImageFetching } = useProfileImage(hasProfileImage)
  const { mutate: uploadAvatar, isPending: isUploading } = useUploadAvatar()
  const { mutate: deleteAvatar, isPending: isDeleting } = useDeleteAvatar()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const isPending = isUploading || isDeleting || isImageFetching
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB')
      return
    }
    uploadAvatar(file, {
      onSuccess: () => toast.success('Avatar updated'),
      onError: () => toast.error('Upload failed. Please try again.'),
    })
  }, [uploadAvatar])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleDelete = () => {
    deleteAvatar(undefined, {
      onSuccess: () => toast.success('Avatar removed'),
      onError: () => toast.error('Could not remove avatar'),
    })
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Avatar with upload overlay */}
      <div
        className="relative cursor-pointer group"
        onClick={() => !isPending && fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <Avatar
          className={`h-24 w-24 ring-2 transition-all duration-200 ${
            isDragging
              ? 'ring-violet-400 scale-105'
              : 'ring-zinc-700 group-hover:ring-violet-500/70'
          }`}
        >
          {imageUrl && <AvatarImage src={imageUrl} alt="Profile picture" />}
          <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
        </Avatar>

        {/* Spinner overlay */}
        <AnimatePresence>
          {isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-zinc-950/70"
            >
              <Loader2 className="text-violet-400 animate-spin" size={22} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hover overlay */}
        {!isPending && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-zinc-950/0 group-hover:bg-zinc-950/60 transition-all duration-200">
            <Camera
              size={20}
              className="text-zinc-50 opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isPending}
          className="flex items-center gap-1.5 text-sm text-violet-400 hover:text-violet-300 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Upload size={13} />
          {isUploading ? 'Uploading…' : hasProfileImage ? 'Change photo' : 'Upload photo'}
        </button>

        {/* Delete button — only shown when user has an image */}
        <AnimatePresence>
          {hasProfileImage && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-red-400 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 size={13} />
              {isDeleting ? 'Removing…' : 'Remove'}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <p className="text-xs text-zinc-600">JPG, PNG, GIF up to 5 MB. Click or drag to upload.</p>
    </div>
  )
}

// ─── Profile form ─────────────────────────────────────────────────────────

function ProfileForm({ user }: { user: ProfileFormValues }) {
  const { mutate: updateProfile, isPending } = useUpdateProfile()

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  })

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile(values, {
      onSuccess: () => toast.success('Profile updated'),
      onError: (err: unknown) => {
        const message = err instanceof Error ? err.message : 'Update failed'
        toast.error(message)
      },
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First name</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last name</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input type="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            className="bg-violet-600 hover:bg-violet-500 text-white"
            disabled={isPending || !form.formState.isDirty}
          >
            {isPending ? (
              <><Loader2 size={15} className="animate-spin" />Saving…</>
            ) : (
              'Save changes'
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────

function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      >
        <h1 className="text-2xl font-bold text-zinc-50">Profile settings</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage your personal information and avatar</p>
      </motion.div>

      {/* Avatar card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.07 }}
      >
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-50 text-base">Profile picture</CardTitle>
            <CardDescription className="text-zinc-400">
              Click or drag and drop to update · Delete to remove
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-8">
            <AvatarUpload
              firstName={user.firstName}
              lastName={user.lastName}
              hasProfileImage={user.hasProfileImage}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Personal info card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.13 }}
      >
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-50 text-base">Personal information</CardTitle>
            <CardDescription className="text-zinc-400">
              Update your name and email address
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
