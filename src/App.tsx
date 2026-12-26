import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { Navigate, Route, Routes } from "react-router-dom";
import { HomeScreen } from "@/home/HomeScreen";
import { TopicScreen } from "@/home/TopicScreen";
import { PlayRoute } from "@/game/PlayRoute";
import { ParentScreen } from "@/parent/ParentScreen";
import { PinGate } from "@/parent/PinGate";

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/topic/:topicId" element={<TopicScreen />} />
          <Route path="/play" element={<PlayRoute />} />
          <Route
            path="/parent"
            element={
              <PinGate>
                <ParentScreen />
              </PinGate>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MotionConfig>
    </LazyMotion>
  );
}
