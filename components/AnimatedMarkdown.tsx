"use client";
import React from "react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import { Copy, Terminal, AlignLeft, Sparkles, CheckCircle2 } from "lucide-react";

const itemVariants = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: "easeOut" } }
};

const MotionComponent = ({ children, as: Tag = "div", className = "", ...props }: any) => {
  const Component = motion(Tag as any);
  return (
    <Component variants={itemVariants} initial="hidden" animate="visible" className={className} {...props}>
      {children}
    </Component>
  );
};
// This component takes markdown content as a prop and renders it with animated transitions using Framer Motion. Each markdown element (like headings, paragraphs, lists, etc.) is wrapped in a MotionComponent that applies the defined animation variants for a smooth fade-in and slide-up effect. The styling is done using Tailwind CSS classes to create a visually appealing presentation of the markdown content.
export default function AnimatedMarkdown({ content }: { content: string }) {
  return (
    <motion.div className="markdown-body" initial="hidden" animate="visible" variants={{
      visible: { transition: { staggerChildren: 0.1 } }
    }}>
      <ReactMarkdown
        components={{
          h1: ({ children, ...props }) => (
            <MotionComponent as="h1" className="text-3xl font-extrabold mb-6 mt-8 flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-[#6c63ff] to-[#00d2ff]" {...props}>
              <Sparkles size={28} className="text-[#6c63ff]" />
              {children}
            </MotionComponent>
          ),
          h2: ({ children, ...props }) => (
            <MotionComponent as="h2" className="text-2xl font-bold mb-4 mt-8 pb-2 border-b border-white/10" {...props}>
              {children}
            </MotionComponent>
          ),
          h3: ({ children, ...props }) => (
            <MotionComponent as="h3" className="text-xl font-bold text-[#00d2ff] mb-3 mt-6" {...props}>
              {children}
            </MotionComponent>
          ),
          p: ({ children, ...props }) => (
            <MotionComponent as="p" className="mb-4 leading-relaxed text-white/80 text-[0.95rem]" {...props}>
              {children}
            </MotionComponent>
          ),
          ul: ({ children, ...props }) => (
            <MotionComponent as="ul" className="space-y-3 mb-6 ml-1" {...props}>
              {children}
            </MotionComponent>
          ),
          ol: ({ children, ...props }) => (
            <MotionComponent as="ol" className="space-y-3 mb-6 ml-5 list-decimal text-white/80" {...props}>
              {children}
            </MotionComponent>
          ),
          li: ({ children, ...props }) => (
            <MotionComponent as="li" className="flex items-start gap-3" {...props}>
              <div className="mt-1 flex-shrink-0">
                <CheckCircle2 size={16} className="text-[#6c63ff]" />
              </div>
              <span className="text-white/85 leading-relaxed">{children}</span>
            </MotionComponent>
          ),
          blockquote: ({ children, ...props }) => (
            <MotionComponent as="blockquote" className="pl-5 py-2 my-6 border-l-4 border-[#00d2ff] bg-gradient-to-r from-[#00d2ff]/10 to-transparent rounded-r-xl" {...props}>
              <div className="text-[#00d2ff]/90 italic font-medium">{children}</div>
            </MotionComponent>
          ),
          pre: ({ children, ...props }) => (
            <MotionComponent as="pre" className="my-6 p-1 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 overflow-hidden shadow-2xl" {...props}>
              <div className="flex items-center justify-between px-4 py-2 bg-black/40 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-white/40" />
                  <span className="text-xs text-white/40 font-mono">CODE</span>
                </div>
              </div>
              <div className="p-4 overflow-x-auto text-[0.9rem] font-mono leading-relaxed">
                {children}
              </div>
            </MotionComponent>
          ),
          code: ({ inline, children, ...props }: any) => {
            return inline ? (
              <code className="px-1.5 py-0.5 rounded-md bg-[#6c63ff]/20 text-[#00d2ff] font-mono text-[0.85em]" {...props}>
                {children}
              </code>
            ) : (
              <code {...props}>{children}</code>
            );
          },
          table: ({ children, ...props }) => (
            <MotionComponent as="div" className="overflow-x-auto my-6 rounded-xl border border-white/10">
              <table className="w-full text-left border-collapse" {...props}>
                {children}
              </table>
            </MotionComponent>
          ),
          th: ({ children, ...props }) => (
            <th className="p-4 bg-white/5 text-white/90 font-semibold text-sm border-b border-white/10" {...props}>
              {children}
            </th>
          ),
          td: ({ children, ...props }) => (
            <td className="p-4 border-b border-white/5 text-white/70 text-[0.9rem]" {...props}>
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </motion.div>
  );
}
