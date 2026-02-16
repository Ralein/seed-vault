"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, Camera, X, Loader2, Image as ImageIcon } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface PlantUploadCardProps {
    onUpload: (file: File) => void
    isUploading: boolean
}

export function PlantUploadCard({ onUpload, isUploading }: PlantUploadCardProps) {
    const [preview, setPreview] = useState<string | null>(null)
    const [isDragging, setIsDragging] = useState(false)

    const handleFile = (file: File) => {
        if (file && file.type.startsWith("image/")) {
            const reader = new FileReader()
            reader.onloadend = () => setPreview(reader.result as string)
            reader.readAsDataURL(file)
            onUpload(file)
        }
    }

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer.files[0]
        handleFile(file)
    }, [])

    return (
        <Card className="border-white/5 bg-white/5 border-dashed border-2 relative overflow-hidden rounded-2xl">
            <CardHeader>
                <CardTitle className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Camera className="h-5 w-5 text-primary" />
                    Plant Scan
                </CardTitle>
                <CardDescription className="text-white/40 font-medium text-xs">
                    Upload or capture a leaf image for AI diagnosis
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AnimatePresence mode="wait">
                    {!preview ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className={`flex flex-col items-center justify-center p-12 rounded-xl transition-colors ${isDragging ? "bg-primary/10" : "bg-black/20"
                                }`}
                            onDragOver={onDragOver}
                            onDragLeave={onDragLeave}
                            onDrop={onDrop}
                        >
                            <div className="bg-primary/20 p-4 rounded-full mb-4">
                                <Upload className="h-8 w-8 text-primary" />
                            </div>
                            <p className="text-white font-bold text-sm mb-2">Drag and drop image here</p>
                            <p className="text-white/20 text-xs mb-6">Support JPEG, PNG up to 10MB</p>

                            <div className="flex gap-3">
                                <input
                                    type="file"
                                    id="plant-image"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) => handleFile(e.target.files![0])}
                                />
                                <Button
                                    onClick={() => document.getElementById("plant-image")?.click()}
                                    className="rounded-full bg-primary text-primary-foreground font-bold text-[10px] uppercase tracking-widest px-6"
                                >
                                    Choose File
                                </Button>
                                <Button
                                    variant="outline"
                                    className="rounded-full bg-white/5 text-white border-white/10 font-bold text-[10px] uppercase tracking-widest px-6"
                                >
                                    <Camera className="h-3 w-3 mr-2" />
                                    Capture
                                </Button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="relative rounded-xl overflow-hidden aspect-square bg-black/40"
                        >
                            <img src={preview} alt="Plant Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                {isUploading ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <Loader2 className="h-10 w-10 text-primary animate-spin" />
                                        <p className="text-white font-bold text-[10px] uppercase tracking-widest">Analyzing Leaf...</p>
                                    </div>
                                ) : (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-4 right-4 bg-black/60 hover:bg-black text-white hover:text-red-500 rounded-full"
                                        onClick={() => setPreview(null)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </CardContent>
        </Card>
    )
}
