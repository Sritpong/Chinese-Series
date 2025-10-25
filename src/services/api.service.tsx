import axios, { AxiosInstance, AxiosResponse, AxiosRequestConfig } from "axios";

export class ApiService {
    private baseURL: string | undefined;
    private instance: AxiosInstance;

    constructor(timeout?: number | undefined | null) {
        this.baseURL = process.env.NEXT_PUBLIC_API_URL;
        this.instance = axios.create({
            baseURL: this.baseURL,
            timeout: timeout || 120 * 1000,
            timeoutErrorMessage: "Time out!",
        });
    }

    getBaseURL = (): string | undefined => {
        return this.baseURL;
    }

    get = async (path: string, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
        return this.instance.get(path, config).then((res: AxiosResponse) => {
            return res;
        });
    }

    post = async (path: string, body: any, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
        return this.instance.post(path, body, config).then((res: AxiosResponse) => {
            return res;
        });
    }

    getSeries = async (): Promise<AxiosResponse> => {
        return this.get("/series", {}).then((res: AxiosResponse) => {
            return res;
        });
    }

    getSerieById = async (id: number | string): Promise<AxiosResponse> => {
        return this.get(`/series/${id}`, {}).then((res: AxiosResponse) => {
            return res;
        });
    }
}