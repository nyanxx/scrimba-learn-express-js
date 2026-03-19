import { Request, Response, NextFunction } from "express";
import { Startup, startups } from "../data/data";

type RequestQuery = {
    industry?: string;
    country?: string;
    has_mvp?: string;
    continent?: string;
    is_seeking_funding?: string;
};

export const getStartups = (
    request: Request<{}, {}, {}, RequestQuery>,
    response: Response,
    next: NextFunction
) => {
    try {
        let filteredData = startups;

        const { industry, country, continent, is_seeking_funding, has_mvp } = request.query;

        if (industry) {
            filteredData = filteredData.filter((sp) => sp.industry.toLowerCase() === industry.toLowerCase());
        }

        if (country) {
            filteredData = filteredData.filter((sp) => sp.country.toLowerCase() === country.toLowerCase());
        }

        if (continent) {
            filteredData = filteredData.filter((sp) => sp.continent.toLowerCase() === continent.toLowerCase());
        }
        if (is_seeking_funding) {
            filteredData = filteredData.filter((sp) => sp.is_seeking_funding === (is_seeking_funding.toLowerCase() === "true" ? true : false));
        }

        if (has_mvp) {
            filteredData = filteredData.filter((sp) => sp.has_mvp === (has_mvp.toLowerCase() === "true" ? true : false));
        }

        response.status(200).json({ data: filteredData });
    } catch (error) {
        next(error);
    }
};



export const getStartupsByParam = (request: Request<{ field?: keyof Startup; term?: string; }>, response: Response, next: NextFunction) => {
    try {
        const { field, term } = request.params;
        const allowedFields = ['country', 'continent', 'industry'];

        let filteredData = startups;

        if (field && term) {
            if (!allowedFields.includes(field)) return response.status(400).json({ message: "Search field not allowed. Please use only 'country', 'continent', 'industry'" });
            filteredData = filteredData.filter(sp => String(sp[field]).toLowerCase() === term.toLowerCase());
        }

        response.status(200).json({ data: filteredData });
    } catch (error) {
        next(error);
    }
};

