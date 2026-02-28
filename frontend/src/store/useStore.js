// frontend/src/store/useStore.js
import { create } from 'zustand';
import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({ baseURL: '/api' });

const useStore = create((set, get) => ({
  assignments: [],
  currentAssignment: null,
  isLoading: false,
  isExecuting: false,
  queryResult: null,
  queryError: null,
  isCorrect: null, // to track if the user's answer is correct or not
  sqlCode: '',
  hint: null,
  isHintLoading: false,

  // this will fetch the list of assignments when the Home component mounts
  fetchAssignments: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/assignments');
      set({ assignments: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load assignments')
    }
  },

  // this will fetch the details of a specific assignment when the Workspace component mounts
  fetchAssignmentDetails: async (id) => {
    set({ 
      isLoading: true, 
      currentAssignment: null, 
      queryResult: null, 
      queryError: null, 
      isCorrect: null,
      hint: null,
      sqlCode: '-- Write your SQL query here\n' 
    });
    try {
      const response = await api.get(`/assignment/${id}`)
      set({ currentAssignment: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      toast.error('Failed to load assignment details')
    }
  },

  setSqlCode: (code) => set({ sqlCode: code }),

  // this will execute the user's SQL query and compare the result with the expected output
  executeQuery: async () => {
    const { currentAssignment, sqlCode } = get()
    if (!currentAssignment || !sqlCode.trim()) {
      toast.error("Please write a query first");
      return;
    }

    set({ isExecuting: true, queryResult: null, queryError: null, hint: null, isCorrect: null });
    const toastId = toast.loading('Executing query...');

    try {
      const response = await api.post('/execute', {
        assignmentId: currentAssignment._id,
        query: sqlCode
      });

      const payload = response.data.result ? response.data.result : response.data;

      if (payload.success) {
        const actualData = payload.data;
        const expectedData = currentAssignment.expectedOutput?.value || [];

        // --- FLEXIBLE VALIDATION LOGIC ---
        // Normalizes data: lowercases keys, converts values to strings, and sorts the rows
        // This makes it completely agnostic to row order or minor type mismatches (e.g. 2 vs "2")
        const normalize = (arr) => arr.map(obj => {
          const lowerCaseObj = {};
          Object.keys(obj).forEach(k => {
            const val = obj[k];
            lowerCaseObj[k.toLowerCase()] = (val === null || val === undefined) ? "" : String(val).trim();
          });
          
          const sortedObj = {}
          Object.keys(lowerCaseObj).sort().forEach(k => {
            sortedObj[k] = lowerCaseObj[k]
          });
          return JSON.stringify(sortedObj);
        }).sort();

        const isMatch = JSON.stringify(normalize(actualData)) === JSON.stringify(normalize(expectedData))

        set({ queryResult: actualData, isCorrect: isMatch, isExecuting: false })
        
        if (isMatch) {
          toast.success('Correct Answer! Great job.', { id: toastId });
        } else {
          toast.success('Query executed, but output is incorrect.', { id: toastId, icon: '⚠️' });
        }

      } else {
        set({ queryError: payload.error, isExecuting: false })
        toast.error('SQL Error: Check your syntax', { id: toastId })
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.response?.data?.result?.error || 'Server connection failed'
      set({ queryError: errorMsg, isExecuting: false })
      toast.error(errorMsg, { id: toastId });
    }
  },

  // this will fetch the hint for the user's query
  fetchHint: async () => {
    const { currentAssignment, sqlCode, queryError } = get();
    set({ isHintLoading: true, hint: null });
    const toastId = toast.loading('Generating hint...');

    try {
      const response = await api.post('/hint', {
        assignmentId: currentAssignment._id,
        question: currentAssignment.question,
        userQuery: sqlCode,
        sqlError: queryError
      });
      set({ hint: response.data.hint, isHintLoading: false })
      toast.success('Hint generated!', { id: toastId })
    } catch (error) {
      set({ isHintLoading: false });
      toast.error('Failed to generate hint', { id: toastId })
    }
  }
}));

export default useStore