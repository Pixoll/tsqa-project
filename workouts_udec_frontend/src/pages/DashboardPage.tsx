import api, { type Workout } from "@/api";
import Clipboard from "@/assets/clipboard.svg";
import Gear from "@/assets/gear.svg";
import Lightning from "@/assets/lightning.svg";
import Person from "@/assets/person.svg";
import Layout from "@/components/ui/Layout";
import StartWorkoutModal from "@/components/workout/StartWorkoutModal";
import { useActiveWorkout } from "@/context/ActiveWorkoutContext";
import { useAuth } from "@/context/AuthContext";
import { type JSX, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function DashboardPage(): JSX.Element {
  const { user } = useAuth();
  const { activeWorkout, workoutTimer } = useActiveWorkout();
  const navigate = useNavigate();
  const [showStartModal, setShowStartModal] = useState(false);
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [workoutStats, setWorkoutStats] = useState({
    totalWorkouts: 0,
    thisWeekWorkouts: 0,
    totalExercises: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);

    try {
      const result = await api.getWorkoutHistoryApiWorkoutsHistoryGet({
        query: {
          skip: 0,
          limit: 1000,
        },
      });

      if (!result.data) {
        console.error("Failed to load dashboard data:", result.error);
      } else {
        const allWorkouts = result.data;
        setRecentWorkouts(allWorkouts.slice(0, 5));

        // Calculate stats
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const thisWeekWorkouts = allWorkouts.filter(workout =>
          new Date(workout.started_at) >= weekAgo
        );

        const totalExercises = allWorkouts.reduce((sum, workout) =>
          sum + (workout.workout_exercises?.length ?? 0), 0
        );

        setWorkoutStats({
          totalWorkouts: allWorkouts.length,
          thisWeekWorkouts: thisWeekWorkouts.length,
          totalExercises
        });
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.full_name?.length ? user.full_name : user?.username}!
          </h1>
          <p className="mt-2 text-gray-600">
            Track your workouts, monitor your progress, and stay consistent.
          </p>
        </div>

        {/* Active Workout Banner */}
        {activeWorkout && (
          <div className="mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Workout in Progress</h2>
                <p className="mt-1 opacity-90">
                  {activeWorkout.name?.length ? activeWorkout.name : "Current Workout"} • {formatTimer(workoutTimer)}
                </p>
                <p className="mt-1 text-sm opacity-80">
                  {activeWorkout.workout_exercises?.length ?? 0} exercises added
                </p>
              </div>
              <button
                onClick={() => void navigate("/workout")}
                className={
                  "bg-white text-indigo-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                }
              >
                Continue Workout
              </button>
            </div>
          </div>
        )}

        {/* Quick Actions & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {!activeWorkout && (
                  <button
                    onClick={() => {
                      setShowStartModal(true);
                    }}
                    className={
                      "w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md "
                      + "shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
                      + " focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    }
                  >
                    <Lightning className="h-5 w-5 mr-2"/>
                    Start New Workout
                  </button>
                )}

                <button
                  onClick={() => void navigate("/profile")}
                  className={
                    "w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md shadow-sm "
                    + "text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 "
                    + "focus:ring-indigo-500 focus:ring-offset-2"
                  }
                >
                  <Person className="h-5 w-5 mr-2"/>
                  View Profile
                </button>

                {user?.is_admin && (
                  <button
                    onClick={() => void navigate("/admin")}
                    className={
                      "w-full flex items-center justify-center px-4 py-3 border border-purple-300 rounded-md shadow-sm"
                      + " text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 focus:outline-none "
                      + "focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                    }
                  >
                    <Gear className="h-5 w-5 mr-2"/>
                    Admin Panel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Your Stats</h3>
              {loading ? (
                <div className="flex items-center justify-center h-24">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-indigo-600">{workoutStats.totalWorkouts}</div>
                    <div className="text-sm text-gray-500">Total Workouts</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{workoutStats.thisWeekWorkouts}</div>
                    <div className="text-sm text-gray-500">This Week</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{workoutStats.totalExercises}</div>
                    <div className="text-sm text-gray-500">Total Exercises</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Workouts</h3>
            <button
              onClick={() => void navigate("/workout")}
              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
            >
              View all →
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : recentWorkouts.length === 0 ? (
            <div className="text-center py-8">
              <Clipboard className="mx-auto h-12 w-12 text-gray-400"/>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No workouts yet</h3>
              <p className="mt-2 text-gray-600">Start your first workout to see your progress here.</p>
              {!activeWorkout && (
                <button
                  onClick={() => {
                    setShowStartModal(true);
                  }}
                  className={
                    "mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm "
                    + "font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 "
                    + "focus:ring-indigo-500 focus:ring-offset-2"
                  }
                >
                  Start Your First Workout
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {recentWorkouts.map((workout) => (
                <div key={workout.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {workout.name?.length ? workout.name : "Workout"}
                      </h4>
                      <div className="mt-1 text-sm text-gray-600">
                        {formatDate(workout.started_at)} • {workout.workout_exercises?.length ?? 0} exercises
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          workout.completed_at
                            ? "bg-green-100 text-green-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {workout.completed_at ? "Completed" : "Active"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Start Workout Modal */}
        <StartWorkoutModal
          isOpen={showStartModal}
          onClose={() => {
            setShowStartModal(false);
          }}
          onWorkoutStarted={() => {
            setShowStartModal(false);
            void navigate("/workout");
          }}
        />
      </div>
    </Layout>
  );
}
