import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const api = axios.create({
  // Requests go through the Next.js rewrite so the PWA always uses one origin.
  baseURL: '/api',
  timeout: 30000,
});

// Authentication Helpers
const getFarmId = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('farm_id');
};

// --- Auth ---

export const useLogin = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post('/login', data);
      localStorage.setItem('farm_id', response.data.farm_id);
      localStorage.setItem('owner_name', response.data.owner_name);
      return response.data;
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post('/register', data);
      return response.data;
    },
  });
};

// --- Health ---

export const useHealthCheck = () => {
  return useQuery({
    queryKey: getHealthCheckQueryKey(),
    queryFn: async () => {
      const response = await api.get('/health');
      return response.data;
    },
  });
};

// --- Fields ---

export const useListFields = () => {
  const farmId = getFarmId();
  return useQuery({
    queryKey: getListFieldsQueryKey(),
    queryFn: async () => {
      if (!farmId) return [];
      const response = await api.get(`/farms/${farmId}/fields`);
      return response.data;
    },
    enabled: !!farmId,
  });
};

export const useCreateField = () => {
  const farmId = getFarmId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const input = data.data || data;
      const response = await api.post('/fields', {
        ...input,
        farm_id: farmId,
        area_acres: input.area_acres ?? input.acres ?? 1,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getListFieldsQueryKey() });
    },
  });
};

// --- Analysis ---

export const useListAnalyses = () => {
  const farmId = getFarmId();
  return useQuery({
    queryKey: getListAnalysesQueryKey(),
    queryFn: async () => {
      if (!farmId) return [];
      const response = await api.get(`/soil-records/farm/${farmId}`);
      return response.data.map((record) => ({
        ...record,
        fieldName: record.field_name || `Field ${record.field_id}`,
        soilType: record.soil_type || 'Soil',
        date: record.sampled_at,
        score: record.soil_health_score,
        status: record.overall_status || 'Saved',
      }));
    },
    enabled: !!farmId,
  });
};

export const useGetAnalysis = (id) => {
  return useQuery({
    queryKey: getGetAnalysisQueryKey(id),
    queryFn: async () => {
      const response = await api.get(`/analysis/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateAnalysis = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      console.log('POST /analysis:', payload);

      const response = await api.post('/analysis', payload);

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getListAnalysesQueryKey(),
      });

      queryClient.invalidateQueries({
        queryKey: getGetDashboardQueryKey(),
      });
    },
  });
};

export const useUploadImage = () => {
  return useMutation({
    mutationFn: async ({ file, field_id }) => {
      const formData = new FormData();

      formData.append('file', file);

      if (field_id) {
        formData.append('field_id', String(field_id));
      }

      const response = await api.post('/images', formData);

      return response.data;
    },
  });
};

// --- Dashboard ---

export const useGetDashboard = () => {
  const farmId = getFarmId();

  return useQuery({
    queryKey: getGetDashboardQueryKey(),
    queryFn: async () => {
      if (!farmId) return null;
      const farmResponse = await api.get(`/farms`);
      const farm = farmResponse.data.find(f => String(f.id) === String(farmId));

      const recordsResponse = await api.get(`/soil-records/farm/${farmId}`);
      const records = recordsResponse.data;
      const latest = records.length > 0 ? records[records.length - 1] : null;

      return {
        farmerName: farm?.owner_name || 'Farmer',
        village: farm?.location?.split(',')[0] || 'Your village',
        hasAnalysis: Boolean(latest),
        healthScore: latest?.soil_health_score ?? null,
        healthStatus: latest?.overall_status || null,
        lastAnalyzed: latest ? latest.sampled_at : null,
        moisture: latest?.moisture ?? null,
        ph: latest?.ph ?? null,
        nitrogen: latest?.nitrogen ?? null,
        organicMatter: latest?.organic_matter ?? null,
        tip: latest
          ? (latest.overall_status === 'Healthy'
            ? 'Keep building what is already working.'
            : 'Review the recommendations in your latest soil report.')
          : 'Start your first soil check to see personalized tips.'
      };
    },
    enabled: !!farmId,
  });
};

// --- Recommendations & Guide ---

export const useListCrops = () => {
  return useQuery({
    queryKey: ['crops'],
    queryFn: async () => {
      const response = await api.get('/recommendations/crops');
      return response.data;
    },
  });
};

export const useListFertilizers = () => {
  return useQuery({
    queryKey: ['fertilizers'],
    queryFn: async () => {
      const response = await api.get('/recommendations/fertilizers');
      return response.data;
    },
  });
};

export const useListReports = () => {
  return useListAnalyses();
};

export const useGetSoilTrend = (fieldId) => {
  return useQuery({
    queryKey: ['soil-trend', fieldId],
    queryFn: async () => {
      const response = await api.get(`/trends/${fieldId}`);
      return response.data;
    },
    enabled: Boolean(fieldId),
  });
};

// --- Assistant ---

export const useListAssistantSuggestions = () => {
  return useQuery({
    queryKey: ['suggestions'],
    queryFn: async () => {
      return ['What is wrong with my soil?', 'Which crop should I grow?', 'Why is nitrogen low?', 'Which fertilizer should I use?'];
    },
  });
};

export const useAskAssistant = () => {
  return useMutation({
    mutationFn: async (question) => {
      const response = await api.post('/assistant', {
        question,
        farm_id: getFarmId() ? Number(getFarmId()) : null,
      });
      return response.data;
    },
  });
};

export const useUpdateField = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/fields/${id}`, data);
      return response.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: getListFieldsQueryKey() }),
  });
};

export const useDeleteField = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`/fields/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: getListFieldsQueryKey() }),
  });
};

// --- Multilingual & AI ---

export const useTranslate = () => {
    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/translations/diagnostic', data);
            return response.data;
        }
    });
};

export const useTTS = () => {
    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/translations/diagnostic-audio', data);
            return response.data;
        }
    });
};

// Query Keys
export const getHealthCheckQueryKey = () => ['health'];
export const getListFieldsQueryKey = () => ['fields'];
export const getListAnalysesQueryKey = () => ['analyses'];
export const getGetAnalysisQueryKey = (id) => ['analysis', id];
export const getGetDashboardQueryKey = () => ['dashboard'];
