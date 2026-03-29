FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet restore src/GlobalTrade.Client.Api/GlobalTrade.Client.Api.csproj
RUN dotnet publish src/GlobalTrade.Client.Api/GlobalTrade.Client.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5002
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Client.Api.dll"]
