import { cn } from "@/lib/utils"

const StepMarker = () => {
    return (
        <div className="flex items-center gap-4 pl-76">
            <div className="grid grid-cols-8 gap-2 flex-1 text-center">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                    <span
                        key={step}
                        className={cn(
                            "text-[10px] font-bold tracking-widest uppercase",
                            (step - 1) % 4 === 0 ? "text-primary" : "text-muted-foreground/60"
                        )}
                    >
                        0{step}
                    </span>
                ))}
            </div>
        </div>
    )
}

export default StepMarker