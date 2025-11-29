import { request } from "@playwright/test";

export default async function globalSetup() {
  console.log(">>> GLOBAL SETUP RUNNING");

  const baseURL = "http://localhost:8000";

  const api = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  const userResponse = await api.post("/api/users/register", {
    data: {
      email: "usuario@test.com",
      username: "usuarioTest",
      password: "securePassword",
      full_name: "Usuario Prueba",
      is_active: true,
      is_admin: false,
    },
  });

  if (!userResponse.ok()) {
    const status = userResponse.status();
    const body = await userResponse.text();
    if (status === 400 || status === 409) {
      console.log("Test user already exists, reusing it. Status:", status);
    } else {
      console.warn("Failed to create test user. Status:", status, "Body:", body);
    }
  } else {
    console.log("Test user created via globalSetup");
  }

  await api.dispose();

  const authApi = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      accept: "application/json",
    },
  });

  const loginResponse = await authApi.post("/api/auth/login", {
    form: {
      email: "admin@example.com",
      password: "admin123",
    },
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  if (!loginResponse.ok()) {
    throw new Error(
      `Admin login failed in globalSetup. Status: ${loginResponse.status()}, Body: ${await loginResponse.text()}`
    );
  }

  const loginJson = await loginResponse.json() as { access_token: string };
  const accessToken = loginJson.access_token;
  console.log("Admin login OK in globalSetup");

  const adminApi = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  try {
    const usersRes = await adminApi.get("/api/admin/users", {
      params: { skip: 0, limit: 1000 },
    });

    if (!usersRes.ok()) {
      console.warn(`Failed to list users in globalSetup. Status: ${usersRes.status()}`);
    } else {
      const users = (await usersRes.json()) as {
        id: number;
        email: string;
        username: string;
        full_name?: string;
      }[];

      const toDelete = users.filter(
        u =>
          u.username === "usuarioNuevo" &&
          u.email === "usuarioNuevo@test.com" &&
          u.full_name === "Usuario Nuevo",
      );

      for (const user of toDelete) {
        const delRes = await adminApi.delete(`/api/admin/users/${user.id}`);
        if (!delRes.ok()) {
          console.warn(`Failed deleting user "usuarioNuevo" (id=${user.id}). Status: ${delRes.status()}`);
        }
      }
    }
  } catch (e) {
    console.warn("Error while deleting usuarioNuevo in globalSetup:", e);
  }

  const exerciseDefinitions = [
    {
      name: "Planchas Test",
      description: "Ejercicio de prueba global setup 1",
      exercise_type: "WEIGHT_BASED",
      muscle_group: "Legs",
      equipment: "Barbell",
      instructions: "Bajar y subir controlado.",
      is_active: true,
    },
    {
      name: "Press banca Test",
      description: "Ejercicio de prueba de press de pecho en banco plano",
      exercise_type: "TIME_BASED",
      muscle_group: "Chest",
      equipment: "Barbell",
      instructions:
        "Acostado en el banco, baja la barra al pecho y empuja de vuelta controlando el movimiento.",
      is_active: true,
    },
  ];

  const createdExerciseIds: Record<string, number> = {};

  try {
    const listRes = await adminApi.get("/api/exercises/", {
      params: { skip: 0, limit: 1000 },
    });
    if (!listRes.ok()) {
      console.warn(
        `Failed to list exercises in globalSetup. Status: ${listRes.status()}, Body: ${await listRes.text()}`
      );
    } else {
      const existingExercises = (await listRes.json()) as { id: number; name: string }[];

      for (const def of exerciseDefinitions) {
        const found = existingExercises.find(e => e.name === def.name);
        if (found) {
          createdExerciseIds[def.name] = found.id;
          console.log(`Exercise "${def.name}" already exists with id=${found.id}, reusing it`);
          continue;
        }

        const res = await adminApi.post("/api/exercises/", { data: def });
        if (!res.ok()) {
          console.warn(
            `Failed creating exercise "${def.name}". Status:`,
            res.status(),
            "Body:",
            await res.text(),
          );
        } else {
          const json = await res.json() as { id: number };
          const id = json.id;
          createdExerciseIds[def.name] = id;
          console.log(`Exercise "${def.name}" created in globalSetup with id=${id}`);
        }
      }
    }
  } catch (e) {
    console.warn("Error while ensuring base exercises in globalSetup:", e);
  }

  const fuerzaId = createdExerciseIds["Planchas Test"];
  const coreId = createdExerciseIds["Press banca Test"];

  // ----- templates base: idempotente con GET e IDs reales -----
  type TemplateDef = {
    name: string;
    description: string;
    is_public: boolean;
    buildExercises: () => {
      exercise_id: number;
      order_index: number;
      suggested_sets: number;
      suggested_reps: number;
      suggested_weight: number;
      suggested_duration: number;
    }[];
  };

  const templateDefinitions: TemplateDef[] = [
    {
      name: "Plantilla Fuerza",
      description: "Template de prueba de fuerza",
      is_public: true,
      buildExercises: () => {
        if (!fuerzaId) return [];
        return [
          {
            exercise_id: fuerzaId,
            order_index: 1,
            suggested_sets: 3,
            suggested_reps: 8,
            suggested_weight: 50,
            suggested_duration: 0,
          },
        ];
      },
    },
    {
      name: "Plantilla Core",
      description: "Template de prueba de core",
      is_public: true,
      buildExercises: () => {
        if (!coreId) return [];
        return [
          {
            exercise_id: coreId,
            order_index: 1,
            suggested_sets: 3,
            suggested_reps: 15,
            suggested_weight: 0,
            suggested_duration: 30,
          },
        ];
      },
    },
  ];

  try {
    const tplListRes = await adminApi.get("/api/admin/workout-templates", {
      params: { skip: 0, limit: 1000 },
    });

    if (!tplListRes.ok()) {
      console.warn(
        `Failed to list templates in globalSetup. Status: ${tplListRes.status()}, Body: ${await tplListRes.text()}`
      );
    } else {
      const existingTemplates = (await tplListRes.json()) as { id: number; name: string }[];

      for (const def of templateDefinitions) {
        const found = existingTemplates.find(t => t.name === def.name);
        if (found) {
          console.log(`Template "${def.name}" already exists with id=${found.id}, reusing it`);
          continue;
        }

        const exercisesPayload = def.buildExercises();
        if (!exercisesPayload.length) {
          console.warn(
            `Skipping template "${def.name}" because required exercise IDs are missing (check setup logs)`
          );
          continue;
        }

        const payload = {
          name: def.name,
          description: def.description,
          is_public: def.is_public,
          exercises: exercisesPayload,
        };

        const res = await adminApi.post("/api/admin/workout-templates", { data: payload });
        if (!res.ok()) {
          console.warn(
            `Failed creating template "${def.name}". Status:`,
            res.status(),
            "Body:",
            await res.text(),
          );
        } else {
          console.log(`Template "${def.name}" created in globalSetup`);
        }
      }
    }
  } catch (e) {
    console.warn("Error while ensuring base templates in globalSetup:", e);
  }

  await authApi.dispose();
  await adminApi.dispose();
}
