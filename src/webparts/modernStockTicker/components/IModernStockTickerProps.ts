import { WebPartContext } from '@microsoft/sp-webpart-base';

export interface IModernStockTickerProps {
  description: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  hasTeamsContext: boolean;
  userDisplayName: string;
  stockAPI: string;
  context: WebPartContext;
}
