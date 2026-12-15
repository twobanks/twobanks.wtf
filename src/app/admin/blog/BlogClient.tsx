// ==========================================
// Arquivo: src/app/admin/blog/BlogClient.tsx
// ==========================================
"use client"

import { deletePost } from "@/actions/blog"
import { EmptyState, PageHeader } from "@/components/patterns"
import { PostDrawer } from "@/components/Drawers/PostDrawer"
import { TableActions } from "@/components/Tables/table-actions"
import { FileText, Plus } from "lucide-react"
import { useState } from "react"

interface Post {
  id: string
  slug: string
  title: string
  excerpt?: string | null
  content: string
  published: boolean
}

interface BlogClientProps {
  initialPosts: Post[]
}

export function BlogClient({ initialPosts }: BlogClientProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  const handleOpenCreate = () => {
    setSelectedPost(null)
    setIsOpen(true)
  }

  const handleOpenEdit = (post: Post) => {
    setSelectedPost(post)
    setIsOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza de que deseja excluir este post?")) {
      await deletePost(id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Gerenciamento do Blog"
        description="Crie e gerencie suas postagens e artigos publicados."
        action={
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" /> Novo Post
          </button>
        }
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-6">
          {!initialPosts || initialPosts.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Nenhum post encontrado."
              className="mt-6"
            />
          ) : (
            <div className="divide-y divide-border">
              {initialPosts.map((post) => (
                <div key={post.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-warning-subtle text-warning">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-semibold text-sm">{post.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {post.excerpt || post.content || "Sem descrição prévia…"} •{" "}
                        <span className={`font-medium ${post.published ? "text-success" : "text-warning"}`}>
                          {post.published ? "Publicado" : "Rascunho"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <TableActions
                    id={post.id}
                    isPaid={true}
                    onEdit={() => handleOpenEdit(post)}
                    onDelete={() => handleDelete(post.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <PostDrawer
        open={isOpen}
        onClose={() => setIsOpen(false)}
        post={selectedPost}
      />
    </div>
  )
}