import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ComingSoonProps {
  feature: string;
  description?: string;
  className?: string;
}

export function ComingSoon({ feature, description, className = "" }: ComingSoonProps) {
  return (
    <Card className={`border-dashed border-border/40 bg-card/30 ${className}`}>
      <CardContent className="flex flex-col items-center justify-center py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber/10 mb-3">
          <Construction className="h-6 w-6 text-amber" />
        </div>
        <h4 className="text-sm font-semibold text-foreground mb-1">
          {feature}
        </h4>
        <p className="text-xs text-muted-foreground max-w-sm">
          {description || "We're actively building this feature. It will be available in an upcoming release."}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber bg-amber/10 px-3 py-1 rounded-full">
          <span className="h-1.5 w-1.5 rounded-full bg-amber animate-pulse" />
          Coming Soon
        </span>
      </CardContent>
    </Card>
  );
}
