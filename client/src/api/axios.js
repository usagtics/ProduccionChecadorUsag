import axios from "axios";

const instance = axios.create({
    baseURL: 'https://api.checadorusag.com.mx/api',
    withCredentials: true
})

export default instance