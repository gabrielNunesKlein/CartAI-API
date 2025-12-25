import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { RevenueService } from "./revenue.service";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller('revenue')
export class RevenueController {
    constructor(private readonly revenueService: RevenueService){}

    @Post('extract')
    @UseInterceptors(FileInterceptor('file'))
    async extract(@UploadedFile() file: Express.Multer.File){
        const text = await this.revenueService.extractRevenue(file.buffer);

        return {
            text
        };
    }
}