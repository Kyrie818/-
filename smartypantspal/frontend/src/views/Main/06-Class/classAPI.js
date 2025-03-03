import axios from 'axios';
import {
    optionRegenerateAPI,
    textToVectorAPI,
    fetchConceptFromTextAPI,
    getExamByClassIdAPI,
    GetAllClassAPI,
    addExamAPI,
    removeExamByExamIdAPI,
    getAllQuestionByClassIdAndWeekAPI,
    modifyExamQuesAPI,
    getQestionIDsByExamIDAPI,
    addMaterialAPI,
    modifyExamStartTimeAPI
} from '@/config/ApiRoutes';

export const option_regenerate = async (question, option) => {

    try {

        const response = await axios.post(
            optionRegenerateAPI,
            {
                params: {
                    question: question,
                    option: option
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！重新生成失敗');
        return [];
    }
}

export const textToVector = async (content, fileName) => {

    try {

        const response = await axios.post(
            textToVectorAPI,
            {
                params: {
                    content: content,
                    fileName: fileName
                },
                withCredentials: true
            }
        );

        console.log(response.data);

    }
    catch (error) {
        console.log('錯誤！轉換向量失敗，錯誤訊息為: ', error);
    }
}

export const fetchConceptFromText = async (content) => {

    try {

        const response = await axios.post(
            fetchConceptFromTextAPI,
            {
                params: {
                    content: content
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！轉換向量失敗，錯誤訊息為: ', error);
    }
}

export const getExamByClassId = async (class_id) => {

    try {

        const response = await axios.post(
            getExamByClassIdAPI,
            {
                params: {
                    class_id: class_id
                },
                withCredentials: true
            }
        );

        // 將 timestamp 轉為台北時間
        response.data.forEach(
            exam => {
                exam.start_time = new Date(Number(exam.start_time)).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' });
                exam.end_time = new Date(Number(exam.end_time)).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' });
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！測驗獲取失敗，錯誤訊息為: ', error);
    }
}

export const getAllClass = async () => {

    try {
        const response = await axios.get(GetAllClassAPI);
        return response.data;
    }
    catch (error) {
        console.log('錯誤！課程獲取失敗，錯誤訊息為: ', error);
    }

}

export const addExam = async (inputValue) => {

    const class_id = inputValue.class_id;
    const week = inputValue.week;
    const start_time = inputValue.start_time;
    const end_time = inputValue.end_time;

    try {

        const response = await axios.post(
            addExamAPI,
            {
                params: {
                    class_id: class_id,
                    week: week,
                    start_time: start_time,
                    end_time: end_time
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！測驗寫入失敗，錯誤訊息為: ', error);
    }
}

export const removeExamByExamId = async (exam_id) => {

    try {

        const response = await axios.post(
            removeExamByExamIdAPI,
            {
                params: {
                    exam_id: exam_id
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！測驗刪除失敗，錯誤訊息為: ', error);
    }
}

export const getAllQuestionByClassIdAndWeek = async (class_id, week) => {

    try {

        const response = await axios.post(
            getAllQuestionByClassIdAndWeekAPI,
            {
                params: {
                    class_id: class_id,
                    week: week
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！題目獲取失敗失敗，錯誤訊息為: ', error);
    }
}

export const modifyExamQues = async (inputValues) => {

    const exam_id = inputValues.exam_id
    const selectedQues = inputValues.selectedQues

    try {

        const response = await axios.post(
            modifyExamQuesAPI,
            {
                params: {
                    exam_id: exam_id,
                    selectedQues: selectedQues
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！題目獲取失敗失敗，錯誤訊息為: ', error);
    }
}

export const getQestionIDsByExamID = async (exam_id) => {

    try {

        const response = await axios.post(
            getQestionIDsByExamIDAPI,
            {
                params: {
                    exam_id: exam_id
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！題目獲取失敗，錯誤訊息為: ', error);
    }
}

export const addMaterial = async (inputValues) => {

    const material_name = inputValues.material_name;
    const selectedConcept = inputValues.selectedConcept;

    try {

        const response = await axios.post(
            addMaterialAPI,
            {
                params: {
                    material_name: material_name,
                    selectedConcept: selectedConcept
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！教材寫入失敗，錯誤訊息為: ', error);
    }
}

export const modifyExamStartTime = async (exam_id, newStartTime) => {

    try {

        const response = await axios.post(
            modifyExamStartTimeAPI,
            {
                params: {
                    exam_id: exam_id,
                    newStartTime: newStartTime
                },
                withCredentials: true
            }
        );

        return response.data;

    }
    catch (error) {
        console.log('錯誤！時間修改失敗，錯誤訊息為: ', error);
    }
}