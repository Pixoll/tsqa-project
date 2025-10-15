import api, { type Exercise, type WorkoutTemplate, type WorkoutTemplateExercise, } from "@/api";
import ArrowDown from "@/assets/arrow-down.svg";
import ArrowUp from "@/assets/arrow-up.svg";
import Exit from "@/assets/exit.svg";
import Files from "@/assets/files.svg";
import Plus from "@/assets/plus.svg";
import Trash from "@/assets/trash.svg";
import { useExercises } from "@/hooks/useExercises";
import { type FormEvent, type JSX, useEffect, useState } from "react";

type WorkoutTemplateModalProps = {
  isOpen: boolean;
  onClose: () => void;
  template: WorkoutTemplate | null;
  onSave: (template: WorkoutTemplate) => void;
};

export default function WorkoutTemplateModal({
  isOpen,
  onClose,
  template,
  onSave
}: WorkoutTemplateModalProps): JSX.Element | null {
  const { exercises: availableExercises, loading: exercisesLoading } = useExercises();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [templateExercises, setTemplateExercises] = useState<WorkoutTemplateExercise[]>([]);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (template) {
        setName(template.name);
        setDescription(template.description?.length ? template.description : "");
        setIsPublic(template.is_public);
        setTemplateExercises(template.template_exercises ?? []);
      } else {
        resetForm();
      }
    }
  }, [isOpen, template]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setIsPublic(false);
    setTemplateExercises([]);
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Template name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      let savedTemplate: WorkoutTemplate;

      if (template) {
        const result = await api.updateWorkoutTemplateApiAdminWorkoutTemplatesTemplateIdPut({
          path: {
            template_id: template.id,
          },
          body: {
            name: name.trim(),
            description: description.trim() || undefined,
            is_public: isPublic
          },
        });

        if (!result.data) {
          setError(api.parseError(result.error, "Failed to save template"));
          setLoading(false);
          return;
        }

        savedTemplate = result.data;
      } else {
        const result = await api.createWorkoutTemplateApiAdminWorkoutTemplatesPost({
          body: {
            name: name.trim(),
            description: description.trim() || undefined,
            is_public: isPublic,
            exercises: templateExercises.map(te => ({
              exercise_id: te.exercise_id,
              order_index: te.order_index,
              suggested_sets: te.suggested_sets ?? undefined,
              suggested_reps: te.suggested_reps ?? undefined,
              suggested_weight: te.suggested_weight ?? undefined,
              suggested_duration: te.suggested_duration ?? undefined
            }))
          },
        });

        if (!result.data) {
          setError(api.parseError(result.error, "Failed to save template"));
          setLoading(false);
          return;
        }

        savedTemplate = result.data;
      }

      onSave(savedTemplate);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save template";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExercise = async (exercise: Exercise) => {
    if (!template) {
      // For new templates, add to local state
      const newExercise: WorkoutTemplateExercise = {
        id: Date.now(),
        template_id: 0,
        exercise_id: exercise.id,
        exercise: exercise,
        order_index: templateExercises.length + 1,
        suggested_sets: 3,
        suggested_reps: exercise.exercise_type === "WEIGHT_BASED" ? 10 : undefined,
        suggested_duration: exercise.exercise_type === "TIME_BASED" ? 30 : undefined,
        notes: "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setTemplateExercises([...templateExercises, newExercise]);
      setShowExerciseSelector(false);
      return;
    }

    // For existing templates, use API call
    try {
      const result = await api.addExerciseToTemplateApiAdminWorkoutTemplatesTemplateIdExercisesPost({
        path: {
          template_id: template.id,
        },
        body: {
          exercise_id: exercise.id,
          order_index: templateExercises.length + 1,
          suggested_sets: 3,
          suggested_reps: exercise.exercise_type === "WEIGHT_BASED" ? 10 : undefined,
          suggested_weight: exercise.exercise_type === "WEIGHT_BASED" ? 20 : undefined,
          suggested_duration: exercise.exercise_type === "TIME_BASED" ? 30 : undefined
        },
      });

      if (!result.data) {
        console.error("Failed to add exercise to template:", result.error);
        setError("Failed to add exercise to template");
        return;
      }

      // Create the full object with exercise data
      const fullExercise: WorkoutTemplateExercise = {
        id: result.data.id,
        template_id: result.data.template_id,
        exercise_id: result.data.exercise_id,
        exercise: exercise,
        order_index: result.data.order_index,
        suggested_sets: result.data.suggested_sets,
        suggested_reps: result.data.suggested_reps,
        suggested_weight: result.data.suggested_weight,
        suggested_duration: result.data.suggested_duration,
        notes: result.data.notes ?? "",
        created_at: result.data.created_at || new Date().toISOString(),
        updated_at: result.data.updated_at ?? new Date().toISOString()
      };

      setTemplateExercises([...templateExercises, fullExercise]);
      setShowExerciseSelector(false);
    } catch (err) {
      console.error("Failed to add exercise to template:", err);
      setError("Failed to add exercise to template");
    }
  };

  const handleRemoveExercise = async (exerciseId: number) => {
    if (!template) {
      // For new templates, just remove from local state
      setTemplateExercises(templateExercises.filter(te => te.id !== exerciseId));
      return;
    }

    // For existing templates, use API call
    try {
      const result = await api.removeExerciseFromTemplateApiAdminWorkoutTemplatesTemplateIdExercisesExerciseIdDelete({
        path: {
          template_id: template.id,
          exercise_id: exerciseId,
        },
      });

      if (result.error) {
        console.error("Failed to remove exercise from template:", result.error);
        setError("Failed to remove exercise from template");
      } else {
        setTemplateExercises(templateExercises.filter(te => te.id !== exerciseId));
      }
    } catch (err) {
      console.error("Failed to remove exercise from template:", err);
      setError("Failed to remove exercise from template");
    }

  };

  const handleUpdateExercise = (exerciseId: number, updates: Partial<WorkoutTemplateExercise>) => {
    setTemplateExercises(templateExercises.map(te =>
      te.id === exerciseId ? { ...te, ...updates } : te
    ));
  };

  const moveExercise = (exerciseId: number, direction: "up" | "down") => {
    const currentIndex = templateExercises.findIndex(te => te.id === exerciseId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= templateExercises.length) return;

    const newExercises = [...templateExercises];
    [newExercises[currentIndex], newExercises[newIndex]] = [newExercises[newIndex], newExercises[currentIndex]];

    // Update order_index
    newExercises.forEach((exercise, index) => {
      exercise.order_index = index + 1;
    });

    setTemplateExercises(newExercises);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const filteredExercises = availableExercises.filter(exercise =>
    !templateExercises.some(te => te.exercise_id === exercise.id)
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {template ? "Edit Template" : "Create New Template"}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <Exit className="h-6 w-6"/>
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
          {/* Template Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Template Name *
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                placeholder="e.g., Push Pull Legs, Full Body Beginner"
                className={
                  "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 "
                  + "focus:ring-indigo-500 focus:border-transparent"
                }
                required
              />
            </div>

            <div>
              <label htmlFor="input-visibility" className="block text-sm font-medium text-gray-700 mb-2">
                Visibility
              </label>
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    id="input-visibility"
                    type="radio"
                    name="visibility"
                    checked={!isPublic}
                    onChange={() => {
                      setIsPublic(false);
                    }}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Private</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="visibility"
                    checked={isPublic}
                    onChange={() => {
                      setIsPublic(true);
                    }}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Public</span>
                </label>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              placeholder="Brief description of this workout template..."
              rows={3}
              className={
                "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 "
                + "focus:ring-indigo-500 focus:border-transparent"
              }
            />
          </div>

          {/* Template Exercises */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Exercises</h3>
              <button
                type="button"
                onClick={() => {
                  setShowExerciseSelector(true);
                }}
                className={
                  "inline-flex items-center px-3 py-2 border border-transparent rounded-md shadow-sm text-sm "
                  + "font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 "
                  + "focus:ring-indigo-500 focus:ring-offset-2"
                }
              >
                <Plus className="h-4 w-4 mr-2"/>
                Add Exercise
              </button>
            </div>

            {templateExercises.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <Files className="mx-auto h-12 w-12 text-gray-400"/>
                <h3 className="mt-4 text-lg font-medium text-gray-900">No exercises yet</h3>
                <p className="mt-2 text-gray-600">Add exercises to create a complete workout template</p>
              </div>
            ) : (
              <div className="space-y-2">
                {templateExercises
                  .sort((a, b) => a.order_index - b.order_index)
                  .map((templateExercise, index) => (
                    <div key={templateExercise.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">
                            {templateExercise.exercise?.name ?? `Exercise ID: ${templateExercise.exercise_id}`}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {templateExercise.exercise?.muscle_group ?? "Unknown muscle group"}
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              moveExercise(templateExercise.id, "up");
                            }}
                            disabled={index === 0}
                            className={
                              "p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            }
                            title="Move up"
                          >
                            <ArrowUp className="h-4 w-4"/>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              moveExercise(templateExercise.id, "down");
                            }}
                            disabled={index === templateExercises.length - 1}
                            className={
                              "p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            }
                            title="Move down"
                          >
                            <ArrowDown className="h-4 w-4"/>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRemoveExercise(templateExercise.id)}
                            className="p-1 text-gray-400 hover:text-red-600"
                            title="Remove exercise"
                          >
                            <Trash className="h-4 w-4"/>
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <label
                            htmlFor="input-suggested-sets"
                            className="block text-xs font-medium text-gray-700 mb-1"
                          >
                            Suggested Sets
                          </label>
                          <input
                            id="input-suggested-sets"
                            type="number"
                            value={templateExercise.suggested_sets ?? ""}
                            onChange={(e) => {
                              handleUpdateExercise(templateExercise.id, {
                                suggested_sets: e.target.value ? parseInt(e.target.value) : undefined
                              });
                            }}
                            min="1"
                            className={
                              "w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1"
                              + " focus:ring-indigo-500"
                            }
                          />
                        </div>

                        {templateExercise.exercise?.exercise_type === "WEIGHT_BASED" && (
                          <>
                            <div>
                              <label
                                htmlFor="input-suggested-reps"
                                className="block text-xs font-medium text-gray-700 mb-1"
                              >
                                Suggested Reps
                              </label>
                              <input
                                id="input-suggested-reps"
                                type="number"
                                value={templateExercise.suggested_reps ?? ""}
                                onChange={(e) => {
                                  handleUpdateExercise(templateExercise.id, {
                                    suggested_reps: e.target.value ? parseInt(e.target.value) : undefined
                                  });
                                }}
                                min="1"
                                className={
                                  "w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none "
                                  + "focus:ring-1 focus:ring-indigo-500"
                                }
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="input-suggested-weight"
                                className="block text-xs font-medium text-gray-700 mb-1"
                              >
                                Suggested Weight (kg)
                              </label>
                              <input
                                id="input-suggested-weight"
                                type="number"
                                value={templateExercise.suggested_weight ?? ""}
                                onChange={(e) => {
                                  handleUpdateExercise(templateExercise.id, {
                                    suggested_weight: e.target.value ? parseFloat(e.target.value) : undefined
                                  });
                                }}
                                min="0"
                                step="0.5"
                                className={
                                  "w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none "
                                  + "focus:ring-1 focus:ring-indigo-500"
                                }
                              />
                            </div>
                          </>
                        )}

                        {templateExercise.exercise?.exercise_type === "TIME_BASED" && (
                          <div>
                            <label
                              htmlFor="input-suggested-duration"
                              className="block text-xs font-medium text-gray-700 mb-1"
                            >
                              Suggested Duration (sec)
                            </label>
                            <input
                              id="input-suggested-duration"
                              type="number"
                              value={templateExercise.suggested_duration ?? ""}
                              onChange={(e) => {
                                handleUpdateExercise(templateExercise.id, {
                                  suggested_duration: e.target.value ? parseInt(e.target.value) : undefined
                                });
                              }}
                              min="1"
                              className={
                                "w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none "
                                + "focus:ring-1 focus:ring-indigo-500"
                              }
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className={
                "px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 "
                + "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              }
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={
                "px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 "
                + "hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 "
                + "disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              }
            >
              {loading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              )}
              {template ? "Update Template" : "Create Template"}
            </button>
          </div>
        </form>

        {/* Exercise Selector Modal */}
        {showExerciseSelector && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-60">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Select Exercise</h3>
                <button
                  onClick={() => {
                    setShowExerciseSelector(false);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Exit className="h-5 w-5"/>
                </button>
              </div>

              {exercisesLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredExercises.map((exercise) => (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => void handleAddExercise(exercise)}
                      className="w-full p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{exercise.name}</h4>
                          <p className="text-sm text-gray-600">{exercise.muscle_group}</p>
                        </div>
                        <div className="text-xs text-gray-500">
                          {exercise.exercise_type === "WEIGHT_BASED" ? "Weight-based" : "Time-based"}
                        </div>
                      </div>
                    </button>
                  ))}

                  {filteredExercises.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No more exercises available to add</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
