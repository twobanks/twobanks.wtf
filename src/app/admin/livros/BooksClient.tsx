// ==========================================
// Arquivo: src/app/admin/livros/BooksClient.tsx
// ==========================================
"use client"

import { deleteBook } from "@/actions/books"
import { EmptyState, PageHeader } from "@/components/patterns"
import { BookDrawer } from "@/components/Drawers/BookDrawer"
import { TableActions } from "@/components/Tables/table-actions"
import { BookOpen, Plus } from "lucide-react"
import { useState } from "react"

interface Book {
  id: string
  title: string
  author: string
  status: string
}

interface BooksClientProps {
  initialBooks: Book[]
}

export function BooksClient({ initialBooks }: BooksClientProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)

  const handleOpenCreate = () => {
    setSelectedBook(null)
    setIsOpen(true)
  }

  const handleOpenEdit = (book: Book) => {
    setSelectedBook(book)
    setIsOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja remover este livro?")) {
      await deleteBook(id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Gerenciamento de Livros"
        description="Acompanhe suas leituras e catálogo literário."
        action={
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" /> Novo Livro
          </button>
        }
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-6">
          {!initialBooks || initialBooks.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Nenhum livro cadastrado."
              className="mt-6"
            />
          ) : (
            <div className="divide-y divide-border">
              {initialBooks.map((book) => (
                <div key={book.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{book.title}</p>
                      <p className="text-xs text-muted-foreground">{book.author} • <span className="capitalize">{book.status}</span></p>
                    </div>
                  </div>
                  <TableActions
                    id={book.id}
                    isPaid={true}
                    onEdit={() => handleOpenEdit(book)}
                    onDelete={() => handleDelete(book.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BookDrawer
        open={isOpen}
        onClose={() => setIsOpen(false)}
        book={selectedBook}
      />
    </div>
  )
}