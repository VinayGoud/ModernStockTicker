import * as React from 'react';
import styles from './ModernStockTicker.module.scss';
import type { IModernStockTickerProps } from './IModernStockTickerProps';
import { StockProvider } from '../../Provider/StockProvider';
import { StockInfirmation } from '../../Provider/StockInfirmation';

import stockTickerIcon from '../assets/StockTicker_.svg';
import upArrowIcon from '../assets/GreenArrowUp.svg';
import downArrowIcon from '../assets/WhiteDeltaDown.svg';

export interface IModernStockTickerState {
  stockDetails: StockInfirmation;
  isLoading: boolean;
  errorMessage: string;
}

export default class ModernStockTicker extends React.Component<IModernStockTickerProps, IModernStockTickerState> {

  private refreshInterval: number | undefined;

  public constructor(props: IModernStockTickerProps) {
    super(props);

    this.state = {
      stockDetails: new StockInfirmation(),
      isLoading: true,
      errorMessage: ''
    };
  }

  public componentDidMount(): void {
    this.getStockData();
    this.refreshInterval = window.setInterval(() => {
      this.getStockData();
    }, 900000); // Refresh every 15 minutes
  }
  public componentWillUnmount(): void {
    if (this.refreshInterval !== undefined) {
      window.clearInterval(this.refreshInterval);
    }
  }

  private getStockData(): void {
    if (!this.props.stockAPI) {
      this.setState({
        stockDetails: new StockInfirmation(),
        isLoading: false,
        errorMessage: 'Stock API URL is not provided.'
      });
      return;
    }

    const stockProvider = new StockProvider();

    stockProvider.getStockDetails(this.props.context, this.props.stockAPI)
      .then((stockDetails: StockInfirmation) => {
        this.setState({
          stockDetails,
          isLoading: false,
          errorMessage: ''
        });
      })
      .catch((error: Error) => {
        console.error('Failed to load stock data: ', error);
        this.setState({
          stockDetails: new StockInfirmation(),
          isLoading: false,
          errorMessage: error?.message || 'Failed to load stock data.'
        });
      });
  }

  public render(): React.ReactElement<IModernStockTickerProps> {
    const { isLoading, errorMessage, stockDetails } = this.state;

    return (
      <section className={styles.modernStockTicker}>
        {isLoading && <div>Loading stock data...</div>}
        {!isLoading && errorMessage && <div>{errorMessage}</div>}
        {!isLoading && !errorMessage && (
          <div className={styles.stockTickerCard}>
            <img src={stockTickerIcon} className={styles.stockTickerImage} alt="Stock Ticker Icon" />
            <div className={styles.stockIdentity}>
              <div className={styles.stockName}>{stockDetails.stockName}</div>
              <div className={styles.stockDetails}>{stockDetails.stockDetails}</div>
            </div>
            <div className={styles.stockTickerRight}>
              <div className={styles.stockPrice}>
                ${stockDetails.stockPrice}
              </div>
              <div className={styles.stockChangeRow}>
                <span
                  className={stockDetails.stockDirection === 'up'
                    ? styles.stockChangeUp
                    : styles.stockChangeDown
                  }
                >
                  <img
                    src={stockDetails.stockDirection === 'up' ? upArrowIcon : downArrowIcon}
                    className={styles.stockChangeArrow}
                    alt=""
                  />
                  {Math.abs(Number(stockDetails.stockChanges)).toFixed(2)}
                </span>

                <span className={styles.stockChangePercent}>
                  ({stockDetails.stockDirection === 'up' ? '+' : '-'}
                {Math.abs(Number(stockDetails.stockChangePercentChange)).toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }
}