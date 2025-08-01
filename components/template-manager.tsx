"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Edit3, Trash2, Save, X, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CustomTemplate {
  id: string
  name: string
  template: string
  style: string
  createdAt: string
}

interface TemplateManagerProps {
  children: React.ReactNode
}

export function TemplateManager({ children }: TemplateManagerProps) {
  const [open, setOpen] = useState(false)
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([])
  const [editingTemplate, setEditingTemplate] = useState<CustomTemplate | null>(null)
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    template: "",
    style: "casual",
  })
  const { toast } = useToast()

  // Load custom templates from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("custom-share-templates")
    if (saved) {
      try {
        setCustomTemplates(JSON.parse(saved))
      } catch (error) {
        console.error("Failed to load custom templates:", error)
      }
    }
  }, [])

  // Save templates to localStorage
  const saveTemplates = (templates: CustomTemplate[]) => {
    localStorage.setItem("custom-share-templates", JSON.stringify(templates))
    setCustomTemplates(templates)
  }

  const createTemplate = () => {
    if (!newTemplate.name.trim() || !newTemplate.template.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide both name and template text",
        variant: "destructive",
      })
      return
    }

    const template: CustomTemplate = {
      id: Date.now().toString(),
      name: newTemplate.name.trim(),
      template: newTemplate.template.trim(),
      style: newTemplate.style,
      createdAt: new Date().toISOString(),
    }

    const updated = [...customTemplates, template]
    saveTemplates(updated)

    setNewTemplate({ name: "", template: "", style: "casual" })
    toast({
      title: "Template created! ✨",
      description: `"${template.name}" has been added to your templates`,
    })
  }

  const updateTemplate = () => {
    if (!editingTemplate) return

    const updated = customTemplates.map((t) => (t.id === editingTemplate.id ? editingTemplate : t))
    saveTemplates(updated)
    setEditingTemplate(null)

    toast({
      title: "Template updated! 📝",
      description: "Your changes have been saved",
    })
  }

  const deleteTemplate = (id: string) => {
    const updated = customTemplates.filter((t) => t.id !== id)
    saveTemplates(updated)

    toast({
      title: "Template deleted",
      description: "Template has been removed",
    })
  }

  const getStyleColor = (style: string) => {
    switch (style) {
      case "achievement":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "motivational":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "casual":
        return "bg-green-100 text-green-800 border-green-200"
      case "humble":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "funny":
        return "bg-pink-100 text-pink-800 border-pink-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Manage Share Templates
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Create New Template */}
          <Card>
            <CardContent className="p-4 space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create New Template
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Template Name</Label>
                  <Input
                    id="template-name"
                    placeholder="e.g., My Achievement Style"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="template-style">Style</Label>
                  <select
                    id="template-style"
                    className="w-full p-2 border rounded-md bg-background"
                    value={newTemplate.style}
                    onChange={(e) => setNewTemplate((prev) => ({ ...prev, style: e.target.value }))}
                  >
                    <option value="casual">Casual</option>
                    <option value="achievement">Achievement</option>
                    <option value="motivational">Motivational</option>
                    <option value="humble">Humble</option>
                    <option value="funny">Funny</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-text">Template Text</Label>
                <Textarea
                  id="template-text"
                  placeholder="Use {habit}, {streak}, {icon}, {category} as placeholders"
                  value={newTemplate.template}
                  onChange={(e) => setNewTemplate((prev) => ({ ...prev, template: e.target.value }))}
                  rows={3}
                />
                <div className="text-xs text-muted-foreground">
                  Available placeholders: {`{habit}`}, {`{streak}`}, {`{icon}`}, {`{category}`}
                </div>
              </div>

              <Button onClick={createTemplate} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </CardContent>
          </Card>

          {/* Custom Templates List */}
          {customTemplates.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium">Your Custom Templates ({customTemplates.length})</h3>

              <div className="space-y-3 max-h-60 overflow-y-auto">
                {customTemplates.map((template) => (
                  <Card key={template.id}>
                    <CardContent className="p-4">
                      {editingTemplate?.id === template.id ? (
                        // Edit Mode
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              value={editingTemplate.name}
                              onChange={(e) =>
                                setEditingTemplate((prev) => (prev ? { ...prev, name: e.target.value } : null))
                              }
                              placeholder="Template name"
                            />
                            <select
                              className="p-2 border rounded-md bg-background"
                              value={editingTemplate.style}
                              onChange={(e) =>
                                setEditingTemplate((prev) => (prev ? { ...prev, style: e.target.value } : null))
                              }
                            >
                              <option value="casual">Casual</option>
                              <option value="achievement">Achievement</option>
                              <option value="motivational">Motivational</option>
                              <option value="humble">Humble</option>
                              <option value="funny">Funny</option>
                            </select>
                          </div>

                          <Textarea
                            value={editingTemplate.template}
                            onChange={(e) =>
                              setEditingTemplate((prev) => (prev ? { ...prev, template: e.target.value } : null))
                            }
                            rows={2}
                          />

                          <div className="flex gap-2">
                            <Button onClick={updateTemplate} size="sm">
                              <Save className="h-3 w-3 mr-1" />
                              Save
                            </Button>
                            <Button onClick={() => setEditingTemplate(null)} variant="outline" size="sm">
                              <X className="h-3 w-3 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{template.name}</h4>
                              <Badge variant="secondary" className={`text-xs ${getStyleColor(template.style)}`}>
                                {template.style}
                              </Badge>
                            </div>
                            <div className="flex gap-1">
                              <Button onClick={() => setEditingTemplate(template)} variant="ghost" size="sm">
                                <Edit3 className="h-3 w-3" />
                              </Button>
                              <Button
                                onClick={() => deleteTemplate(template.id)}
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground bg-gray-50 dark:bg-gray-800 p-2 rounded">
                            {template.template}
                          </p>

                          <div className="text-xs text-muted-foreground">
                            Created {new Date(template.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {customTemplates.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No custom templates yet</p>
              <p className="text-sm">Create your first template above!</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
