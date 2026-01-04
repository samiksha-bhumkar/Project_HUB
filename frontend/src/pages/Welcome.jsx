import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Logo from "../components/Logo";

export default function Welcome() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,#14263d,#0d1b2a)] px-6 relative overflow-hidden text-[var(--ph-text)]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center space-y-8 max-w-3xl bg-[#122238]/80 px-10 py-14 rounded-[2.5rem] shadow-[0_40px_90px_rgba(0,224,255,0.18)] border border-[#21324c] backdrop-blur"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="flex justify-center"
        >
          <Logo size="xl" className="shadow-[0_25px_45px_rgba(0,224,255,0.35)]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-6xl font-extrabold text-[var(--ph-text)] mb-4 leading-tight">
            Build Bold Ideas with <span className="bg-gradient-to-r from-[#00E0FF] via-[#25F4EE] to-[#00E0FF] bg-clip-text text-transparent">ProjectHub</span>
          </h1>
          <p className="text-lg text-[var(--ph-muted)] max-w-2xl mx-auto">
            Launch, collaborate, and ship projects with a refined workflow, instant notifications, and a vibrant community of makers.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <Link to="/login" className="btn text-lg px-12 py-4">
            Continue
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </motion.div>

      <div className="absolute top-12 left-10 w-72 h-72 rounded-full bg-[#00E0FF]/25 blur-[140px]" />
      <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-[#25F4EE]/15 blur-[160px]" />
    </div>
  );
}
