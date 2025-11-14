import path from "path";
import HtmlWebpackPlugin from "html-webpack-plugin";
import webpack from "webpack";

const __dirname = path.resolve();
const API_BASE_URL = process.env.BACKEND_URL || "";

/** @type {import('webpack').Configuration} */
const config = {
  entry: path.resolve(__dirname, "src", "index.tsx"),
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "bundle.[contenthash].js",
    clean: true,
    publicPath: "/",
  },
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx"],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "public", "index.html"),
    }),
    new webpack.DefinePlugin({
      __BACKEND_URL__: JSON.stringify(API_BASE_URL),
    }),
  ],
  devServer: {
    port: 5173,
    hot: true,
    historyApiFallback: true,
    client: {
      overlay: true,
    },
    proxy: [
      {
        context: ["/api"],
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    ],
  },
};

export default config;
