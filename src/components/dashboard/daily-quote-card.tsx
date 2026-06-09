"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getDailyQuote } from "@/lib/data/quotes";

export function DailyQuoteCard() {
  const quote = getDailyQuote();

  return (
    <Card className="border-border/50 bg-gradient-to-br from-violet-500/5 to-indigo-500/5 backdrop-blur-sm overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 ring-1 ring-violet-500/20">
            <Quote className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <Badge variant="outline" className="mb-2 text-[10px] border-violet-500/30 text-violet-300">
              {quote.category}
            </Badge>
            <motion.blockquote
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm font-medium leading-relaxed italic"
            >
              &ldquo;{quote.text}&rdquo;
            </motion.blockquote>
            <p className="mt-2 text-xs text-muted-foreground">— {quote.author}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
