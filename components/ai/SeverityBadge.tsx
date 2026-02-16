import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface SeverityBadgeProps {
    severity: string
    className?: string
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
    const getStyles = () => {
        switch (severity.toLowerCase()) {
            case "low":
                return "bg-green-100 text-green-700 border-green-200"
            case "medium":
                return "bg-yellow-100 text-yellow-700 border-yellow-200"
            case "high":
                return "bg-red-100 text-red-700 border-red-200"
            default:
                return "bg-gray-100 text-gray-700 border-gray-200"
        }
    }

    return (
        <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider", getStyles(), className)}>
            {severity}
        </Badge>
    )
}
