/**
 * Webpack Configuration for user-chat SPA
 *
 * This config sets up Module Federation for shell integration.
 * Entry points are exposed for PublicHome, UserHome, and AdminHome.
 */
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const { ModuleFederationPlugin } = require('webpack').container;

const isProduction = process.env.NODE_ENV === 'production';
const APP_PORT = parseInt(process.env.USER_CHAT_FRONTEND_PORT || '3204', 10);

// Shared deps MUST match pnpm-workspace.yaml catalog versions exactly
const SHARED_DEPS = {
  react: { singleton: true, requiredVersion: '19.2.0', eager: true },
  'react-dom': { singleton: true, requiredVersion: '19.2.0', eager: true },
  'react-router-dom': { singleton: true, requiredVersion: '7.9.4', eager: true },
  zustand: { singleton: true, requiredVersion: '5.0.8', eager: true },
};

// Entry points MUST match manifest.json
const EXPOSES = {
  './PublicHome': './src/dashboards/PublicHome.tsx',
  './UserHome': './src/dashboards/UserHome.tsx',
  './AdminHome': './src/dashboards/AdminHome.tsx',
};

module.exports = {
  mode: isProduction ? 'production' : 'development',

  entry: './src/bootstrap.tsx',

  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: isProduction ? 'static/js/[name].[contenthash].js' : 'static/js/[name].js',
    publicPath: 'auto',
    clean: true,
  },

  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: [
          isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
          'css-loader',
          'postcss-loader',
        ],
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg)$/,
        type: 'asset/resource',
        generator: {
          filename: 'static/images/[name].[hash][ext]',
        },
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/,
        type: 'asset/resource',
        generator: {
          filename: 'static/fonts/[name].[hash][ext]',
        },
      },
    ],
  },

  plugins: [
    new ModuleFederationPlugin({
      name: 'user_chat', // Underscores only, no hyphens
      filename: 'remoteEntry.js',
      exposes: EXPOSES,
      shared: SHARED_DEPS,
    }),

    new HtmlWebpackPlugin({
      template: './public/index.html',
      filename: 'index.html',
    }),

    ...(isProduction
      ? [
          new MiniCssExtractPlugin({
            filename: 'static/css/[name].[contenthash].css',
          }),
        ]
      : []),
  ],

  devServer: {
    port: APP_PORT,
    hot: true,
    historyApiFallback: true,
    headers: {
      // CORS headers REQUIRED for Module Federation
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    },
    proxy: [
      {
        context: ['/api'],
        target: process.env.USER_CHAT_API_URL || 'http://localhost:3204',
        changeOrigin: true,
      },
    ],
  },

  optimization: {
    splitChunks: {
      chunks: 'async', // Only async chunks for MF compatibility
    },
  },

  devtool: isProduction ? 'source-map' : 'eval-source-map',
};
