import axios from 'axios';
import {
    optionRegenerateAPI,
    textToVectorAPI,
    fetchConceptFromTextAPI,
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

        console.log(response.data);
        
    }
    catch (error) {
        console.log('錯誤！轉換向量失敗，錯誤訊息為: ', error);
    }
}

