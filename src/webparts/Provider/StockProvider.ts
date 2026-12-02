import { SPHttpClient } from "@microsoft/sp-http";
import { WebPartContext } from "@microsoft/sp-webpart-base";
import { StockInfirmation } from "./StockInfirmation";

interface IStockApiResponse {
    Quotes: {
        Microsoft: {
            Change: string | number;
            Last: string | number;
            Currency: string;
            ChangePercent: string | number;
            Symbol?: string;
            Instrument?: {
                CommonName?: string;
                Ticker?: string;
                Exchange?: {
                    PrimaryExchange?: string;
                };
            };
        };
    };
}

export class StockProvider {

    public getStockDetails(
        context: WebPartContext,
        stockUrl: string
    ): Promise<StockInfirmation> {

        return context.spHttpClient.get(stockUrl, SPHttpClient.configurations.v1)
            .then(response => {

                if(!response.ok) {
                    throw new Error(`Stock API request failed: ${response.status} ${response.statusText}`);
                }
                return response.json();
            })
            .then((respons: IStockApiResponse) => {
                if(!respons?.Quotes?.Microsoft) {
                    throw new Error('Invalid stock API response: missing Microsoft quote');
                }

                const stockInfirmation = new StockInfirmation();

                stockInfirmation.stockChanges =
                    parseFloat(String(respons.Quotes.Microsoft.Change)).toFixed(2);

                stockInfirmation.stockPrice =
                    parseFloat(String(respons.Quotes.Microsoft.Last)).toFixed(2);

                stockInfirmation.stockDirection =
                    parseFloat(String(respons.Quotes.Microsoft.Change))>=0
                    ?'up'
                    :'down';

                stockInfirmation.stockCurrency =
                    respons.Quotes.Microsoft.Currency;

                stockInfirmation.stockChangePercentChange =
                    parseFloat(String(respons.Quotes.Microsoft.ChangePercent)).toFixed(2);

                const quote = respons.Quotes.Microsoft;
                const commonName = quote.Instrument && quote.Instrument.CommonName;
                const ticker = quote.Instrument && quote.Instrument.Ticker;
                stockInfirmation.stockName = commonName || ticker || quote.Symbol || '';

                const primaryExchange = quote.Instrument && quote.Instrument.Exchange
                    ? quote.Instrument.Exchange.PrimaryExchange
                    : '';

                if (primaryExchange) {
                    const exchangeName = primaryExchange.replace(/^U\.S\.:\s*/, '').trim();
                    stockInfirmation.stockDetails = exchangeName
                        ? `${exchangeName.toUpperCase()} .LIVE`
                        : '';
                }

                return stockInfirmation;

            });

    }
}

