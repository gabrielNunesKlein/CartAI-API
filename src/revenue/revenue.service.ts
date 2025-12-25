import { BadGatewayException, Injectable, NotFoundException } from "@nestjs/common";
import { LlmService } from "../shared/llm.service";
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import { PostgresService } from "src/shared/postgres.service";
import { ChatService } from "src/chat/chat.service";


@Injectable()
export class RevenueService {

    constructor(
        private readonly postgresService: PostgresService,
        private chatService: ChatService,
        private llmService: LlmService,
    ){}

    async extractRevenue(buffer: Buffer): Promise<{
        store_id: number;
        products: {
            id: number;
            name: string;
            price: number;
            similarity: number;
        }[]}[]> {
        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(buffer),
        });

        const pdf = await loadingTask.promise;

        let text = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            text += content.items
                .map((item: any) => item.str)
                .join(' ')
                .replace(/\s+/g, ' ')
                + '\n';
        }

        const ingredients = await this.llmService.extractIngredients(text);
        const embeddings = await this.llmService.embedInput(
            ingredients
        );

        const relevantProductsGroupedByStore =
            await this.postgresService.client.query<{
            store_id: number;
            products: {
                id: number;
                name: string;
                price: number;
                similarity: number;
            }[];
            }>(
            `
            SELECT store_id, JSON_AGG(
            JSON_BUILD_OBJECT(
                'id', id,
                'name', name,
                'price', price,
                'similarity', p.embedding <=> $1
            )
                ) AS products
                FROM products p
                WHERE p.embedding <=> $1 < 0.65
                GROUP BY store_id
            `,
            [JSON.stringify(embeddings.embedding)],
        );

        console.dir(relevantProductsGroupedByStore.rows, { depth: null });

        if (relevantProductsGroupedByStore.rows.length === 0) {
            throw new NotFoundException(
            'No relevant products found for the given input.',
            );
        }

        const llmResponse = await this.llmService.suggestCarts(
            relevantProductsGroupedByStore.rows,
            ingredients,
        );

        if (!llmResponse || !llmResponse.carts) {
            throw new BadGatewayException(
            'Failed to get cart suggestions from the LLM',
            );
        }
        
        await this.chatService.saveSuggestedCarts(null, llmResponse.carts);
      
        return relevantProductsGroupedByStore.rows;

    }
}