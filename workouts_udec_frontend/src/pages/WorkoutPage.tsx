import Check from "@/assets/check.svg";
import Clock from "@/assets/clock.svg";
import Exit from "@/assets/exit.svg";
import Files from "@/assets/files.svg";
import Lightning from "@/assets/lightning.svg";
import Plus from "@/assets/plus.svg";
import Layout from "@/components/ui/Layout";
import ExerciseSelector from "@/components/workout/ExerciseSelector";
import StartWorkoutModal from "@/components/workout/StartWorkoutModal";
import WorkoutExerciseCard from "@/components/workout/WorkoutExerciseCard";
import { useActiveWorkout } from "@/context/ActiveWorkoutContext";
import { type JSX, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function WorkoutPage(): JSX.Element {
  const {
    activeWorkout,
    loading,
    error,
    workoutTimer,
    completeWorkout,
    cancelWorkout,
    clearError
  } = useActiveWorkout();

  const navigate = useNavigate();
  const [showStartModal, setShowStartModal] = useState(false);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);

  const formatTimer = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleCompleteWorkout = async () => {
    try {
      await completeWorkout();
      setShowCompleteConfirm(false);
      await navigate("/dashboard");
    } catch (error) {
      console.error("Failed to complete workout:", error);
    }
  };

  const handleCancelWorkout = async () => {
    if (window.confirm("Are you sure you want to cancel this workout? All progress will be lost.")) {
      try {
        await cancelWorkout();
        await navigate("/dashboard");
      } catch (error) {
        console.error("Failed to cancel workout:", error);
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        {error && (
          <div
            className={
              "mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center "
              + "justify-between"
            }
          >
            <span>{error}</span>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-600"
            >
              <Exit className="h-4 w-4"/>
            </button>
          </div>
        )}

        {!activeWorkout ? (
          // No active workout - show start options
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <Lightning className="mx-auto h-12 w-12 text-gray-400"/>
              <h2 className="mt-4 text-xl font-medium text-gray-900">Ready to start your workout?</h2>
              <p className="mt-2 text-gray-600">
                Begin a new workout session to track your exercises, sets, and progress.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => {
                    setShowStartModal(true);
                  }}
                  className={
                    "inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md "
                    + "shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 "
                    + "focus:ring-indigo-500 focus:ring-offset-2"
                  }
                >
                  <Plus className="h-5 w-5 mr-2"/>
                  Start Workout
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Active workout - show workout interface
          <div className="space-y-6">
            {/* Workout Header */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {activeWorkout.name?.length ? activeWorkout.name : "Current Workout"}
                  </h1>
                  <div className="mt-2 flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-1"/>
                    <span className="font-mono text-lg text-indigo-600">{formatTimer(workoutTimer)}</span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowExerciseSelector(true);
                    }}
                    className={
                      "inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm "
                      + "font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 "
                      + "focus:ring-indigo-500 focus:ring-offset-2"
                    }
                  >
                    <Plus className="h-4 w-4 mr-2"/>
                    Add Exercise
                  </button>
                  <button
                    onClick={() => {
                      setShowCompleteConfirm(true);
                    }}
                    className={
                      "inline-flex items-center px-4 py-2 border border-green-300 rounded-md shadow-sm text-sm "
                      + "font-medium text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 "
                      + "focus:ring-green-500 focus:ring-offset-2"
                    }
                  >
                    <Check className="h-4 w-4 mr-2"/>
                    Complete
                  </button>
                  <button
                    onClick={() => void handleCancelWorkout()}
                    className={
                      "inline-flex items-center px-4 py-2 border border-red-300 rounded-md shadow-sm text-sm "
                      + "font-medium text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 "
                      + "focus:ring-red-500 focus:ring-offset-2"
                    }
                  >
                    <Exit className="h-4 w-4 mr-2"/>
                    Cancel
                  </button>
                </div>
              </div>
            </div>

            {/* Workout Exercises */}
            <div className="space-y-4">
              {activeWorkout.workout_exercises && activeWorkout.workout_exercises.length > 0 ? (
                activeWorkout.workout_exercises
                  .sort((a, b) => a.order_index - b.order_index)
                  .map((workoutExercise) => (
                    <WorkoutExerciseCard
                      key={workoutExercise.id}
                      workoutExercise={workoutExercise}
                    />
                  ))
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <Files className="mx-auto h-12 w-12 text-gray-400"/>
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No exercises yet</h3>
                  <p className="mt-2 text-gray-600">Add exercises to your workout to start tracking your sets.</p>
                  <button
                    onClick={() => {
                      setShowExerciseSelector(true);
                    }}
                    className={
                      "mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm "
                      + "font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 "
                      + "focus:ring-indigo-500 focus:ring-offset-2"
                    }
                  >
                    Add First Exercise
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modals */}
        <StartWorkoutModal
          isOpen={showStartModal}
          onClose={() => {
            setShowStartModal(false);
          }}
          onWorkoutStarted={() => {
            setShowStartModal(false);
          }}
        />

        <ExerciseSelector
          isOpen={showExerciseSelector}
          onClose={() => {
            setShowExerciseSelector(false);
          }}
        />

        {/* Complete Workout Confirmation */}
        {showCompleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Complete Workout?</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to complete this workout? This action cannot be undone.
              </p>
              <div className="flex space-x-3 justify-end">
                <button
                  onClick={() => {
                    setShowCompleteConfirm(false);
                  }}
                  className={
                    "px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 "
                    + "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  }
                >
                  Cancel
                </button>
                <button
                  onClick={() => void handleCompleteWorkout()}
                  className={
                    "px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white "
                    + "bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 "
                    + "focus:ring-offset-2"
                  }
                >
                  Complete Workout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
