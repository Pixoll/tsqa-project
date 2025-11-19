import { api } from "@/api";

import { type WorkoutTemplate } from "@/api";
import Clipboard from "@/assets/clipboard.svg";
import Files from "@/assets/files.svg";
import NotePen from "@/assets/note-pen.svg";
import Plus from "@/assets/plus.svg";
import Refresh from "@/assets/refresh.svg";
import Search from "@/assets/search.svg";
import Trash from "@/assets/trash.svg";
import { type JSX, useEffect, useState } from "react";
import WorkoutTemplateModal from "./WorkoutTemplateModal";

export default function WorkoutTemplateManagement(): JSX.Element {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    void loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await api.readWorkoutTemplatesApiWorkoutsTemplatesGet();

      if (!result.data) {
        setError(api.parseError(result.error, "Failed to load templates"));
      } else {
        setTemplates(result.data);
      }
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } }; message?: string };
      setError(error.response?.data?.detail ?? error.message ?? "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    setShowModal(true);
  };

  const handleEditTemplate = (template: WorkoutTemplate) => {
    setEditingTemplate(template);
    setShowModal(true);
  };

  const handleDeleteTemplate = async (templateId: number) => {
    if (!window.confirm("Are you sure you want to delete this template? This action cannot be undone.")) {
      return;
    }

    try {
      const result = await api.deleteWorkoutTemplateApiAdminWorkoutTemplatesTemplateIdDelete({
        path: {
          template_id: templateId,
        },
      });

      if (result.error) {
        setError(api.parseError(result.error, "Failed to delete template"));
      } else {
        setTemplates(templates.filter(t => t.id !== templateId));
      }
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } }; message?: string };
      setError(error.response?.data?.detail ?? error.message ?? "Failed to delete template");
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTemplate(null);
  };

  const handleTemplateSaved = (savedTemplate: WorkoutTemplate) => {
    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === savedTemplate.id ? savedTemplate : t));
    } else {
      setTemplates([...templates, savedTemplate]);
    }
    handleModalClose();
  };

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workout Templates</h2>
          <p className="mt-1 text-gray-600">
            Create and manage workout templates that users can use to start their workouts
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => void loadTemplates()}
            className={
              "inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium "
              + "text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
              + "focus:ring-offset-2 disabled:opacity-50"
            }
          >
            <Refresh className="h-4 w-4 mr-2"/>
            Refresh
          </button>
          <button
            onClick={handleCreateTemplate}
            className={
              "inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium "
              + "text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
              + "focus:ring-offset-2"
            }
          >
            <Plus className="h-4 w-4 mr-2"/>
            Create Template
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400"/>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
            }}
            placeholder="Search templates..."
            className={
              "block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 "
              + "focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 "
              + "focus:border-indigo-500"
            }
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="text-center py-12">
          <Clipboard className="mx-auto h-12 w-12 text-gray-400"/>
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            {searchTerm ? "No templates found" : "No templates yet"}
          </h3>
          <p className="mt-2 text-gray-600">
            {searchTerm
              ? "Try adjusting your search terms"
              : "Create your first workout template to help users get started quickly"
            }
          </p>
          {!searchTerm && (
            <button
              onClick={handleCreateTemplate}
              className={
                "mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm "
                + "font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 "
                + "focus:ring-indigo-500 focus:ring-offset-2"
              }
            >
              Create First Template
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-white shadow rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {template.name}
                  </h3>
                  {template.description && (
                    <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                      {template.description}
                    </p>
                  )}
                </div>

                <div className="ml-4 flex items-center space-x-2">
                  <button
                    onClick={() => {
                      handleEditTemplate(template);
                    }}
                    className="p-1 text-gray-400 hover:text-indigo-600"
                    title="Edit template"
                  >
                    <NotePen className="h-4 w-4"/>
                  </button>
                  <button
                    onClick={() => void handleDeleteTemplate(template.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                    title="Delete template"
                  >
                    <Trash className="h-4 w-4"/>
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center">
                  <Files className="h-4 w-4 mr-1"/>
                  {template.template_exercises?.length ?? 0} exercises
                </div>

                <div className="flex items-center">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      template.is_public
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {template.is_public ? "Public" : "Private"}
                  </span>
                </div>
              </div>

              <div className="mt-3 text-xs text-gray-400">
                Created {new Date(template.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <WorkoutTemplateModal
        isOpen={showModal}
        onClose={handleModalClose}
        template={editingTemplate}
        onSave={handleTemplateSaved}
      />
    </div>
  );
}
