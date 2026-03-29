FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet restore src/GlobalTrade.Gateway/GlobalTrade.Gateway.csproj
RUN dotnet publish src/GlobalTrade.Gateway/GlobalTrade.Gateway.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5000
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Gateway.dll"]
